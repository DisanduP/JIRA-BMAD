import axios from 'axios';

const JIRA_BASE_URL = process.env.JIRA_BASE_URL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;
const JIRA_EMAIL = process.env.JIRA_EMAIL;

async function testJiraConnection() {
  try {
    console.log('Testing Jira connection...');

    // Test creating an issue with proper ADF format
    const response = await axios.post(
      `${JIRA_BASE_URL}/rest/api/3/issue`,
      {
        fields: {
          project: { key: 'KAN' }, // Using the project key from your URL
          summary: 'Test issue from BMAD MCP Server',
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: 'This is a test issue created by the Jira MCP server integration.'
                  }
                ]
              }
            ]
          },
          issuetype: { name: 'Task' },
        },
      },
      {
        auth: {
          username: JIRA_EMAIL,
          password: JIRA_API_TOKEN,
        },
        headers: { 'Content-Type': 'application/json' },
      }
    );

    console.log('✅ Success! Created test issue:', response.data.key);
    console.log('View it at:', `${JIRA_BASE_URL}/browse/${response.data.key}`);

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testJiraConnection();
