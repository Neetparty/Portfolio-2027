import { existsSync, statSync } from "node:fs";

// Linked worktrees share Git config; leave their hooks path untouched.
if (
    process.env.HUSKY !== "0" &&
    statSync(".git", { throwIfNoEntry: false })?.isDirectory() &&
    existsSync("node_modules/husky")
) {
    const { default: install } = await import("husky");
    const error = install();

    if (error) {
        console.error(error);
        process.exitCode = 1;
    }
}
