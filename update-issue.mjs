const axios = require('axios');

async function updateIssue() {
  const JIRA_BASE_URL = process.env.JIRA_BASE_URL;
  const JIRA_EMAIL = process.env.JIRA_EMAIL;
  const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;

  try {
    // First, get available transitions
    const transitionsResponse = await axios.get(
      `${JIRA_BASE_URL}/rest/api/3/issue/KAN-19/transitions`,
      {
        auth: {
          username: JIRA_EMAIL,
          password: JIRA_API_TOKEN,
        },
      }
    );

    const transition = transitionsResponse.data.transitions.find(
      (t) => t.name.toLowerCase() === 'done'
    );

    if (!transition) {
      console.log('Status "Done" not available for KAN-19');
      return;
    }

    await axios.post(
      `${JIRA_BASE_URL}/rest/api/3/issue/KAN-19/transitions`,
      {
        transition: { id: transition.id },
      },
      {
        auth: {
          username: JIRA_EMAIL,
          password: JIRA_API_TOKEN,
        },
        headers: { 'Content-Type': 'application/json' },
      }
    );

    console.log('✅ KAN-19 updated to Done status');
  } catch (error) {
    console.error('Error updating issue:', error.message);
  }
}

updateIssue();
