"""Shared by the tests."""


def few(items, n=10):
    """A long list told short in a failure: its
    first n and how many there are."""
    items = sorted(items, key=str)
    more = len(items) - n
    head = ", ".join(map(str, items[:n]))
    return head + (f" (+{more} more)" if more > 0 else "")
