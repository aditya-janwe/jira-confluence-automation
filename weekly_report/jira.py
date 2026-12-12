"""Read-only Jira Cloud issue retrieval."""

from __future__ import annotations

import base64
import json
import os
import re
from collections.abc import Sequence
from dataclasses import dataclass
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen


_PROJECT_KEY_RE = re.compile(r"^[A-Z][A-Z0-9]*$")
_FIELDS = (
    "summary",
    "issuetype",
    "status",
    "assignee",
    "created",
    "updated",
    "resolutiondate",
    "labels",
)


class JiraError(Exception):
    """Raised when Jira configuration or retrieval fails."""


@dataclass(frozen=True)
class JiraConfig:
    base_url: str
    email: str
    api_token: str
    project_key: str

    @classmethod
    def from_env(cls, project_key: str | None = None) -> "JiraConfig":
        required = {
            "JIRA_BASE_URL": os.environ.get("JIRA_BASE_URL"),
            "JIRA_EMAIL": os.environ.get("JIRA_EMAIL"),
            "JIRA_API_TOKEN": os.environ.get("JIRA_API_TOKEN"),
        }
        missing = [name for name, value in required.items() if not value]
        if project_key is None:
            project_key = os.environ.get("JIRA_PROJECT_KEY")
            if not project_key:
                missing.append("JIRA_PROJECT_KEY")
        if missing:
            raise JiraError(
                "Missing required environment variable(s): " + ", ".join(missing)
            )

        assert all(required.values())
        assert project_key is not None
        config = cls(
            base_url=required["JIRA_BASE_URL"].rstrip("/"),
            email=required["JIRA_EMAIL"],
            api_token=required["JIRA_API_TOKEN"],
            project_key=project_key,
        )
        config.validate()
        return config

    def validate(self) -> None:
        parsed_url = urlsplit(self.base_url)
        if (
            parsed_url.scheme != "https"
            or not parsed_url.netloc
            or parsed_url.path not in ("", "/")
            or parsed_url.username
            or parsed_url.password
            or parsed_url.query
            or parsed_url.fragment
        ):
            raise JiraError(
                "JIRA_BASE_URL must be an HTTPS URL without credentials, "
                "a query, or a fragment."
            )
        if not self.email.strip() or not self.api_token:
            raise JiraError("JIRA_EMAIL and JIRA_API_TOKEN must not be empty.")
        if not _PROJECT_KEY_RE.fullmatch(self.project_key):
            raise JiraError(
                "JIRA_PROJECT_KEY must contain an uppercase letter followed "
                "by uppercase letters or digits."
            )


def fetch_project_issues(
    config: JiraConfig,
    *,
    fields: Sequence[str] = _FIELDS,
    jql_extra: str | None = None,
    page_size: int = 100,
) -> list[dict]:
    """Fetch all issues in the configured project, following Jira pagination."""
    config.validate()
    if isinstance(page_size, bool) or not isinstance(page_size, int) or page_size <= 0:
        raise JiraError("page_size must be a positive integer.")
    if isinstance(fields, (str, bytes)) or not isinstance(fields, Sequence):
        raise JiraError("fields must be a sequence of Jira field IDs.")
    if not fields or any(not isinstance(field, str) or not field.strip() for field in fields):
        raise JiraError("fields must contain non-empty Jira field IDs.")
    normalized_fields = tuple(field.strip() for field in fields)
    if len(set(normalized_fields)) != len(normalized_fields):
        raise JiraError("fields must not contain duplicate Jira field IDs.")
    if jql_extra is not None and (
        not isinstance(jql_extra, str) or not jql_extra.strip()
    ):
        raise JiraError("jql_extra must be a non-empty JQL clause when supplied.")

    endpoint = urlunsplit(
        (*urlsplit(config.base_url)[:2], "/rest/api/3/search/jql", "", "")
    )
    credentials = base64.b64encode(
        f"{config.email}:{config.api_token}".encode("utf-8")
    ).decode("ascii")
    jql = f"project = {config.project_key}"
    if jql_extra is not None:
        jql += f" AND ({jql_extra.strip()})"
    jql += " ORDER BY updated DESC"
    next_page_token = None
    seen_tokens = set()
    issues = []

    while True:
        params = {
            "jql": jql,
            "maxResults": str(page_size),
            "fields": ",".join(normalized_fields),
        }
        if next_page_token:
            params["nextPageToken"] = next_page_token
        request = Request(
            f"{endpoint}?{urlencode(params)}",
            headers={
                "Accept": "application/json",
                "Authorization": f"Basic {credentials}",
            },
            method="GET",
        )
        try:
            with urlopen(request, timeout=30) as response:
                payload = json.loads(response.read().decode("utf-8"))
        except HTTPError as error:
            raise JiraError(f"Jira returned HTTP {error.code}.") from error
        except URLError as error:
            raise JiraError(f"Could not connect to Jira: {error.reason}.") from error
        except TimeoutError as error:
            raise JiraError("Jira request timed out.") from error
        except (UnicodeDecodeError, json.JSONDecodeError) as error:
            raise JiraError("Jira returned an invalid JSON response.") from error

        if not isinstance(payload, dict) or not isinstance(payload.get("issues"), list):
            raise JiraError("Jira response is missing its issues list.")
        page_issues = payload["issues"]
        if not all(isinstance(issue, dict) for issue in page_issues):
            raise JiraError("Jira returned an invalid issue record.")
        issues.extend(page_issues)

        next_page_token = payload.get("nextPageToken")
        if next_page_token is None or next_page_token == "":
            break
        if not isinstance(next_page_token, str) or next_page_token in seen_tokens:
            raise JiraError("Jira returned an invalid or repeated pagination token.")
        seen_tokens.add(next_page_token)

    return issues
