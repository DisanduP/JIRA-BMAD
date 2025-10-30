import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import axios from "axios";

const JIRA_BASE_URL = process.env.JIRA_BASE_URL || "https://your-jira-instance.atlassian.net";
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;
const JIRA_EMAIL = process.env.JIRA_EMAIL;

class JiraMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: "jira-mcp-server",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
  }

  setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "create_jira_issue",
            description: "Create a new issue in Jira",
            inputSchema: {
              type: "object",
              properties: {
                projectKey: { type: "string", description: "Jira project key" },
                summary: { type: "string", description: "Issue summary" },
                description: { type: "string", description: "Issue description" },
                issueType: { type: "string", description: "Issue type (e.g., Task, Story)", default: "Task" },
              },
              required: ["projectKey", "summary"],
            },
          },
          {
            name: "update_jira_issue_status",
            description: "Update the status of a Jira issue",
            inputSchema: {
              type: "object",
              properties: {
                issueKey: { type: "string", description: "Jira issue key (e.g., PROJ-123)" },
                status: { type: "string", description: "New status (e.g., Done, In Review, To Do)" },
              },
              required: ["issueKey", "status"],
            },
          },
          {
            name: "get_jira_issue",
            description: "Get details of a Jira issue",
            inputSchema: {
              type: "object",
              properties: {
                issueKey: { type: "string", description: "Jira issue key" },
              },
              required: ["issueKey"],
            },
          },
          {
            name: "create_sprint",
            description: "Create a new sprint in Jira",
            inputSchema: {
              type: "object",
              properties: {
                name: { type: "string", description: "Sprint name" },
                boardId: { type: "number", description: "Jira board ID", default: 1 },
                startDate: { type: "string", description: "Sprint start date (ISO format)" },
                endDate: { type: "string", description: "Sprint end date (ISO format)" },
              },
              required: ["name"],
            },
          },
          {
            name: "update_issue_sprint",
            description: "Assign an issue to a sprint",
            inputSchema: {
              type: "object",
              properties: {
                issueKey: { type: "string", description: "Jira issue key" },
                sprintId: { type: "number", description: "Sprint ID to assign the issue to" },
              },
              required: ["issueKey", "sprintId"],
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      switch (name) {
        case "create_jira_issue":
          return await this.createIssue(args);
        case "update_jira_issue_status":
          return await this.updateIssueStatus(args);
        case "get_jira_issue":
          return await this.getIssue(args);
        case "create_sprint":
          return await this.createSprint(args);
        case "update_issue_sprint":
          return await this.updateIssueSprint(args);
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    });
  }

  async createIssue(args) {
    try {
      const response = await axios.post(
        `${JIRA_BASE_URL}/rest/api/3/issue`,
        {
          fields: {
            project: { key: args.projectKey },
            summary: args.summary,
            description: {
              type: 'doc',
              version: 1,
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: args.description || 'No description provided'
                    }
                  ]
                }
              ]
            },
            issuetype: { name: args.issueType || "Task" },
          },
        },
        {
          auth: {
            username: JIRA_EMAIL,
            password: JIRA_API_TOKEN,
          },
          headers: { "Content-Type": "application/json" },
        }
      );

      return {
        content: [
          {
            type: "text",
            text: `Issue created: ${response.data.key}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error creating issue: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }

  async updateIssueStatus(args) {
    try {
      // First, get available transitions
      const transitionsResponse = await axios.get(
        `${JIRA_BASE_URL}/rest/api/3/issue/${args.issueKey}/transitions`,
        {
          auth: {
            username: JIRA_EMAIL,
            password: JIRA_API_TOKEN,
          },
        }
      );

      const transition = transitionsResponse.data.transitions.find(
        (t) => t.name.toLowerCase() === args.status.toLowerCase()
      );

      if (!transition) {
        return {
          content: [
            {
              type: "text",
              text: `Status '${args.status}' not available for issue ${args.issueKey}`,
            },
          ],
          isError: true,
        };
      }

      await axios.post(
        `${JIRA_BASE_URL}/rest/api/3/issue/${args.issueKey}/transitions`,
        {
          transition: { id: transition.id },
        },
        {
          auth: {
            username: JIRA_EMAIL,
            password: JIRA_API_TOKEN,
          },
          headers: { "Content-Type": "application/json" },
        }
      );

      return {
        content: [
          {
            type: "text",
            text: `Issue ${args.issueKey} status updated to ${args.status}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error updating issue status: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }

  async getIssue(args) {
    try {
      const response = await axios.get(
        `${JIRA_BASE_URL}/rest/api/3/issue/${args.issueKey}`,
        {
          auth: {
            username: JIRA_EMAIL,
            password: JIRA_API_TOKEN,
          },
        }
      );

      const issue = response.data;
      return {
        content: [
          {
            type: "text",
            text: `Issue: ${issue.key}\nSummary: ${issue.fields.summary}\nStatus: ${issue.fields.status.name}\nDescription: ${issue.fields.description || "N/A"}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error getting issue: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }

  async createSprint(args) {
    try {
      const sprintData = {
        name: args.name,
        originBoardId: args.boardId || 1,
      };

      if (args.startDate) {
        sprintData.startDate = args.startDate;
      }
      if (args.endDate) {
        sprintData.endDate = args.endDate;
      }

      const response = await axios.post(
        `${JIRA_BASE_URL}/rest/agile/1.0/sprint`,
        sprintData,
        {
          auth: {
            username: JIRA_EMAIL,
            password: JIRA_API_TOKEN,
          },
          headers: { "Content-Type": "application/json" },
        }
      );

      return {
        content: [
          {
            type: "text",
            text: `Sprint created: ${response.data.name} (ID: ${response.data.id})`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error creating sprint: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }

  async updateIssueSprint(args) {
    try {
      const response = await axios.put(
        `${JIRA_BASE_URL}/rest/api/3/issue/${args.issueKey}`,
        {
          fields: {
            customfield_10020: args.sprintId, // Sprint field ID
          },
        },
        {
          auth: {
            username: JIRA_EMAIL,
            password: JIRA_API_TOKEN,
          },
          headers: { "Content-Type": "application/json" },
        }
      );

      return {
        content: [
          {
            type: "text",
            text: `Issue ${args.issueKey} assigned to sprint ${args.sprintId}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error updating issue sprint: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Jira MCP server running on stdio");
  }
}

const server = new JiraMCPServer();
server.run().catch(console.error);
