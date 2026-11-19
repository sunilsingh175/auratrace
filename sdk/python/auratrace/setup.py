"""
AuraTrace SDK CLI Setup Tool.
Allows developers to connect their GitHub repository and configure repair mode
(Autonomous Repair, Automatic PR, or Notification Only) directly from the terminal
— no dashboard or account registration required.
"""

import argparse
import sys
import os

from .metadata import resolve_installation_id, resolve_endpoint


def prompt_choice(prompt_text: str, options: list[tuple[str, str]], default_idx: int = 0) -> str:
    """Prompt user with numbered options and return the selected key."""
    print(prompt_text)
    for idx, (key, desc) in enumerate(options, 1):
        indicator = " (default)" if idx - 1 == default_idx else ""
        print(f"  [{idx}] {desc}{indicator}")
    
    while True:
        try:
            choice = input(f"Choose option [1-{len(options)}]: ").strip()
            if not choice:
                return options[default_idx][0]
            val = int(choice)
            if 1 <= val <= len(options):
                return options[val - 1][0]
            print(f"Please enter a number between 1 and {len(options)}.")
        except ValueError:
            print(f"Please enter a valid number (1-{len(options)}).")
        except (KeyboardInterrupt, EOFError):
            print("\nSetup cancelled.")
            sys.exit(0)


def main():
    parser = argparse.ArgumentParser(
        description="AuraTrace SDK Setup — Interactive terminal configuration"
    )
    parser.add_argument("--repo", help="GitHub repository (e.g. owner/repo)")
    parser.add_argument("--token", help="GitHub Personal Access Token or App token")
    parser.add_argument("--branch", default="main", help="Target branch (default: main)")
    parser.add_argument(
        "--mode",
        choices=["autonomous", "pull_request", "notification_only"],
        help="Repair mode: autonomous | pull_request | notification_only",
    )
    parser.add_argument("--endpoint", help="AuraTrace ingestion backend URL")
    parser.add_argument("--non-interactive", dest="non_interactive", action="store_true", help="Run without interactive prompts")

    args = parser.parse_args()

    endpoint = args.endpoint or resolve_endpoint()
    installation_id = resolve_installation_id()

    print("\n====================================================================")
    print("⚡ AuraTrace Developer Setup — Automatic AI Bug-Fixing SDK")
    print("====================================================================")
    print(f"  • Anonymous Installation ID : {installation_id}")
    print(f"  • Ingestion Endpoint         : {endpoint}")
    print("--------------------------------------------------------------------")
    print("AuraTrace operates in the background. Zero dashboard login required.\n")

    if args.non_interactive:
        repo = args.repo or ""
        token = args.token or ""
        branch = args.branch or "main"
        mode = args.mode or "pull_request"
    else:
        # Step 1: Ask what repair outcome the developer wants
        repair_modes = [
            ("pull_request", "Automatic PR (Recommended) — AuraTrace detects, fixes, tests, and opens a GitHub PR for your review"),
            ("autonomous", "Autonomous Repair — AuraTrace detects, fixes, tests, merges, and triggers deployment automatically"),
            ("notification_only", "Notification Only — AuraTrace diagnoses and suggests fixes via alerts, with NO GitHub changes"),
        ]

        if args.mode:
            mode = args.mode
            print(f"Selected repair mode: {mode}")
        else:
            mode = prompt_choice("\nHow do you want AuraTrace to handle bugs?", repair_modes, default_idx=0)

        # Step 2: Handle GitHub access depending on the selected mode
        repo = args.repo or ""
        token = args.token or ""
        branch = args.branch or "main"

        if mode == "notification_only":
            print("\nℹ️ Mode selected: Notification Only")
            print("   GitHub repository access is NOT required.")
            print("   AuraTrace will capture errors, diagnose root causes, and notify you without touching your repo.")
        else:
            print(f"\n🔑 GitHub Authorization required for '{mode}' mode:")
            print("   AuraTrace needs repository access to push fixes or create Pull Requests.")
            
            try:
                need_github = input("Do you want to connect a GitHub repository now? [Y/n]: ").strip().lower()
                if need_github in ["n", "no"]:
                    print("Switching to 'notification_only' mode since GitHub access was not provided.")
                    mode = "notification_only"
                else:
                    if not repo:
                        repo = input("  Enter GitHub repository (owner/repo): ").strip()
                    if not token:
                        token = input("  Enter GitHub access token (or press Enter to authorize via browser): ").strip()
                    if not branch:
                        branch = input("  Target branch [main]: ").strip() or "main"
            except (KeyboardInterrupt, EOFError):
                print("\nSetup cancelled.")
                sys.exit(0)

    print("\n--------------------------------------------------------------------")
    print("Saving configuration...")

    from .client import AuraTrace
    client = AuraTrace(endpoint=endpoint, installation_id=installation_id)

    if mode != "notification_only" and repo and token:
        success = client.authorize_github(
            repo=repo,
            token=token,
            branch=branch,
            repair_mode=mode,
        )
        if success:
            print("✅ SUCCESS: GitHub repository linked successfully!")
        else:
            print("ℹ️ Local configuration saved (backend will synchronize when reachable).")
    else:
        # Register or update mode with backend
        client.authorize_github(
            repo=repo or "none",
            token="none",
            branch=branch,
            repair_mode=mode,
        )
        print("✅ SUCCESS: Configuration active!")

    print("\n====================================================================")
    print(f"🎉 AuraTrace is ready for installation: {installation_id}")
    print(f"   Active Mode : {mode.upper()}")
    print("--------------------------------------------------------------------")
    if mode == "autonomous":
        print("   Workflow: Crash -> Diagnosis -> Fix -> Sandbox Test -> PR & Auto-Merge -> Deploy")
    elif mode == "pull_request":
        print("   Workflow: Crash -> Diagnosis -> Fix -> Sandbox Test -> GitHub PR -> You Review & Merge")
    else:
        print("   Workflow: Crash -> Diagnosis -> Fix -> Developer Notification (No repo changes)")
    print("====================================================================\n")


if __name__ == "__main__":
    main()
