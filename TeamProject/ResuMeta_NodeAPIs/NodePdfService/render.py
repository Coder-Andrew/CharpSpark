"""Render a static document without access to remote or local resources."""
import resource
import sys
from weasyprint import CSS, HTML

resource.setrlimit(resource.RLIMIT_CPU, (10, 10))
resource.setrlimit(resource.RLIMIT_AS, (768 * 1024**2, 768 * 1024**2))


def deny_resource(url, *args, **kwargs):
    raise ValueError("External resources disabled")


document = HTML(string=sys.stdin.read(), url_fetcher=deny_resource)
style = CSS(string="@page { size: A4 } body { font: 10px Arial, sans-serif }")
sys.stdout.buffer.write(document.write_pdf(stylesheets=[style]))
