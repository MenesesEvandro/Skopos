/**
 * Dashboard HTML Template
 * Builds the complete HTML document for the dashboard
 */
import { getDashboardStyles } from './styles.js';
import { getDashboardBodyHTML } from './body-html.js';
import { getDashboardScripts } from './scripts.js';

export function getDashboardHTML(): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SKOPOS Visual Dashboard</title>
    <style>
        ${getDashboardStyles()}
    </style>
</head>
<body>
    ${getDashboardBodyHTML()}
    <script>
        ${getDashboardScripts()}
    </script>
</body>
</html>`;
}
