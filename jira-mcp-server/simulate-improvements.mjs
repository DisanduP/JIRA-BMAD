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

async function simulateImprovementAnalysis() {
  console.log('🤖 BMAD Analyst analyzing To-Do app improvements...\n');

  const improvements = [
    {
      summary: 'FEAT-1: Add Due Dates to Tasks',
      description: 'Allow users to set due dates for tasks with date picker. Show overdue tasks in red and upcoming tasks with warnings.'
    },
    {
      summary: 'FEAT-2: Add Task Categories/Tags',
      description: 'Implement category system (Work, Personal, Shopping, etc.) with color coding and filtering by category.'
    },
    {
      summary: 'FEAT-3: Add Search and Filter Functionality',
      description: 'Add search bar to find tasks by text, and filters for status, category, and due date ranges.'
    },
    {
      summary: 'FEAT-4: Enhanced Data Persistence',
      description: 'Improve localStorage with data validation, backup/restore functionality, and export tasks to JSON.'
    },
    {
      summary: 'FEAT-5: Add Priority Levels',
      description: 'Implement priority system (High/Medium/Low) with visual indicators and sorting by priority.'
    },
    {
      summary: 'FEAT-6: Dark Mode Toggle',
      description: 'Add dark/light mode toggle with persistent preference and smooth transitions.'
    }
  ];

  console.log('📋 Creating Jira issues for app improvements...\n');

  for (const improvement of improvements) {
    await createJiraIssue('KAN', improvement.summary, improvement.description);
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n🎉 Improvement analysis complete! Check your Jira board for the new feature requests.');
}

simulateImprovementAnalysis();
