"""Smoke test for the training studio after npm run build."""

import os, http.server, threading, functools
from playwright.sync_api import sync_playwright

httpd = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0),
    functools.partial(http.server.SimpleHTTPRequestHandler, directory="dist"),
)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(
        executable_path=os.environ.get("CHROME", "/tmp/chromium"), args=["--no-sandbox"]
    )
    a = b.new_page()
    errors = []
    a.on("pageerror", lambda e: errors.append(str(e)))
    a.set_default_timeout(65000)
    a.goto(f"http://127.0.0.1:{httpd.server_port}/#train")
    a.click("#load")
    a.wait_for_selector("#target")
    a.check('input[value="Random forest"]')
    a.click("#fit button")
    a.click("#challenge button")
    a.wait_for_selector("#verdict h3")
    assert "Confusion matrix" in a.inner_text("#verdict")
    a.click("#predict button")
    a.wait_for_selector("#explanation:not(:empty)")
    for name in ["report", "save"]:
        with a.expect_download() as dl:
            a.click("#" + name)
        assert dl.value.path().stat().st_size > 500
    for width in [1360, 1030, 390]:
        a.set_viewport_size(dict(width=width, height=900))
        for tab in ["portfolio", "math", "media", "stress", "viva", "data"]:
            a.click(f'.switch a[href="#train/{tab}"]')
            a.wait_for_selector(
                f'.switch a[aria-current][href="#train/{tab}"]', timeout=4000
            )
            assert a.locator("#practice").inner_text(), tab
            assert a.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                tab,
                width,
            )
            if tab == "math":
                for j in range(12):
                    a.select_option("#topic", index=j)
                    assert "NaN" not in a.inner_text("#answer")
            if tab == "stress":
                a.click("#repeat")
                assert "bias" in a.inner_text("#variance")
            if tab == "viva":
                a.select_option("#kind", index=1)
                for name in ["begin", "check", "next"]:
                    a.click("#" + name)
            if tab == "data":
                assert "45 rows" in a.inner_text("#preview")
            if tab == "media":
                assert "probability" in a.inner_text("#spam")
    a.click("#use")
    a.wait_for_selector("#target")
    assert "Extracted table" in a.inner_text("#config")
    a.click("#fit button")
    a.wait_for_selector("#save")
    assert not errors, errors
    print("Training, exports, mobile and study workflows passed")
