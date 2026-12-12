from datetime import datetime, timezone

from mcp.server.mcpserver import MCPServer

mcp = MCPServer("echo-demo")


@mcp.tool()
def echo(text: str) -> str:
    """Return the same text that was sent in."""
    return text


@mcp.tool()
def get_time() -> str:
    """Return the current UTC timestamp in ISO 8601 format."""
    return datetime.now(timezone.utc).isoformat()


@mcp.tool()
def calculate(a: float, b: float, operation: str) -> float:
    """Perform arithmetic on two numbers.

    operation must be one of: add, subtract, multiply, divide.
    """
    operations = {
        "add": lambda x, y: x + y,
        "subtract": lambda x, y: x - y,
        "multiply": lambda x, y: x * y,
        "divide": lambda x, y: x / y,
    }
    if operation not in operations:
        raise ValueError(f"Unknown operation '{operation}'. Use one of: {', '.join(operations)}.")
    if operation == "divide" and b == 0:
        raise ValueError("Cannot divide by zero.")
    return operations[operation](a, b)


if __name__ == "__main__":
    mcp.run()  # stdio transport by default