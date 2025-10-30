# Jira MCP Server

This MCP server provides tools to interact with Jira for task management in BMAD agent workflows.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set environment variables:
   - `JIRA_BASE_URL`: Your Jira instance URL (e.g., https://yourcompany.atlassian.net)
   - `JIRA_API_TOKEN`: Your Jira API token
   - `JIRA_EMAIL`: Your Jira email address

3. Run the server:
   ```bash
   npm start
   ```

## Tools Provided

- `create_jira_issue`: Create a new issue in Jira
- `update_jira_issue_status`: Update the status of an existing issue
- `get_jira_issue`: Retrieve details of an issue

## Integration with BMAD Agents

The server is designed to be used by BMAD agents like the requirements analyst, project manager, and developer to automatically create and update Jira tasks based on project progress.

For example:
- Analyst creates issues for identified requirements
- Developer updates status as they work on tasks
- PM monitors progress through Jira
