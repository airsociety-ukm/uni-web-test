
import re
import subprocess
import time
import sys
from pathlib import Path

# ---------------- CONFIGURATION ----------------

PROJECT_DIR = Path(r"C:\Users\asadk\Desktop\dummy website")

CLOUDFLARED = Path(
    r"C:\Program Files (x86)\cloudflared\cloudflared.exe"
)

BACKEND_URL = "http://127.0.0.1:8000"

# ------------------------------------------------

def run_git(*args):
    subprocess.run(
        ["git", *args],
        cwd=PROJECT_DIR,
        check=True
    )


def main():

    # Check required paths
    if not PROJECT_DIR.is_dir():
        raise FileNotFoundError("Website repository not found.")

    if not CLOUDFLARED.is_file():
        raise FileNotFoundError("cloudflared.exe not found.")

    # Check Git repository
    run_git("rev-parse", "--is-inside-work-tree")

    # Start Cloudflare tunnel
    print("\nStarting Cloudflare Quick Tunnel...")

    tunnel = subprocess.Popen(
        [
            str(CLOUDFLARED),
            "tunnel",
            "--url",
            BACKEND_URL
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
        bufsize=1
    )

    new_url = None

    try:
        # Wait for generated URL
        start_time = time.time()

        while time.time() - start_time < 90:
            line = tunnel.stdout.readline()

            if line:
                print(line.rstrip())

                match = re.search(
                    r"https://[a-zA-Z0-9-]+\.trycloudflare\.com",
                    line
                )

                if match:
                    new_url = match.group(0)
                    break

            if tunnel.poll() is not None:
                raise RuntimeError("Cloudflare tunnel stopped unexpectedly.")

        if not new_url:
            raise TimeoutError("Could not obtain Cloudflare URL.")

        print("\nCloudflare URL:", new_url)

        # Update website files
        extensions = {".html", ".js", ".jsx", ".ts", ".tsx"}
        excluded = {"node_modules", ".git", ".next", "dist", "build"}

        updated_files = []

        for file in PROJECT_DIR.rglob("*"):

            if not file.is_file() or file.suffix.lower() not in extensions:
                continue

            if excluded.intersection(file.relative_to(PROJECT_DIR).parts):
                continue

            try:
                content = file.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue

            updated = re.sub(
                r'(src=["\']https://)[^"\']+(/chatbot-widget\.min\.js["\'])',
                lambda m: m.group(1) + new_url + m.group(2),
                content
            )

            updated = re.sub(
                r'(data-api-url=["\'])https://[^"\']+',
                lambda m: m.group(1) + new_url,
                updated
            )

            if updated != content:
                file.write_text(updated, encoding="utf-8")
                updated_files.append(file)

        if not updated_files:
            print("\nNo matching chatbot embed URLs found.")
            print("Check your website embed script.")
            return

        print("\nUpdated files:")
        for file in updated_files:
            print(file.relative_to(PROJECT_DIR))

        # Git commit and push
        run_git(
            "add",
            *[str(f.relative_to(PROJECT_DIR)) for f in updated_files]
        )

        result = subprocess.run(
            ["git", "diff", "--cached", "--quiet"],
            cwd=PROJECT_DIR
        )

        if result.returncode == 0:
            print("\nNo changes to commit.")
        else:
            run_git("commit", "-m", "Update Cloudflare tunnel URL")
            run_git("push", "origin", "main")

            print("\nWebsite changes pushed successfully!")

        print("\nYour chatbot tunnel is running.")
        print("Website:", "https://ukm-web-brown.vercel.app/")
        print("Backend:", new_url)

        print("\nPress CTRL+C to stop the tunnel.")

        # Keep Python alive while tunnel runs
        tunnel.wait()

    except KeyboardInterrupt:
        print("\nStopping Cloudflare tunnel...")

    finally:
        if tunnel.poll() is None:
            tunnel.terminate()
            try:
                tunnel.wait(timeout=5)
            except subprocess.TimeoutExpired:
                tunnel.kill()

        print("Tunnel stopped.")


if __name__ == "__main__":
    main()
