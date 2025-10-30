import axios from 'axios';

const JIRA_BASE_URL = process.env.JIRA_BASE_URL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;
const JIRA_EMAIL = process.env.JIRA_EMAIL;

async function createJiraIssue(projectKey, summary, description) {
  try {
    const response = await axios.post(
      `${JIRA_BASE_URL}/rest/api/3/issue`,
      {
        fields: {
          project: { key: projectKey },
          summary: summary,
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: description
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

    console.log(`✅ Created: ${response.data.key} - ${summary}`);
    return response.data.key;
  } catch (error) {
    console.error(`❌ Error creating issue: ${error.message}`);
    return null;
  }
}

async function simulateRequirementsAnalyst() {
  console.log('🤖 BMAD Requirements Analyst analyzing To-Do app...\n');

  const requirements = [
    {
      summary: 'FR1: Add New Task Functionality',
      description: 'Implement ability to add new tasks to the To-Do list with title and optional description. Must validate input and prevent empty tasks.'
    },
    {
      summary: 'FR2: Edit Existing Task',
      description: 'Allow users to edit task title and description. Should preserve other task properties and validate input.'
    },
    {
      summary: 'FR3: Delete Task Feature',
      description: 'Implement task deletion with confirmation dialog to prevent accidental removal. Should update the task list immediately.'
    },
    {
      summary: 'FR4: Mark Task Complete/Incomplete',
      description: 'Toggle task completion status with visual indicators. Completed tasks should be styled differently and remain in list.'
    },
    {
      summary: 'FR5: View All Tasks',
      description: 'Display all tasks in a clean, organized list with status indicators. Should handle empty state gracefully.'
    },
    {
      summary: 'NFR1: Responsive Design',
      description: 'Application must work on desktop and mobile devices with appropriate touch interactions and responsive layout.'
    },
    {
      summary: 'NFR2: Data Persistence',
      description: 'Tasks should persist between browser sessions using localStorage. No data loss on page refresh.'
    }
  ];

  console.log('📋 Creating Jira issues for identified requirements...\n');

  for (const req of requirements) {
    await createJiraIssue('KAN', req.summary, req.description);
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n🎉 Requirements analysis complete! Check your Jira board for the new issues.');
}

simulateRequirementsAnalyst();
