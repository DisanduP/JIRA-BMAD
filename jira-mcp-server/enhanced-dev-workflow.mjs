import axios from 'axios';

const JIRA_BASE_URL = process.env.JIRA_BASE_URL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;
const JIRA_EMAIL = process.env.JIRA_EMAIL;

async function updateJiraStatus(issueKey, status) {
  try {
    // First get available transitions
    const transitionsResponse = await axios.get(
      `${JIRA_BASE_URL}/rest/api/3/issue/${issueKey}/transitions`,
      {
        auth: {
          username: JIRA_EMAIL,
          password: JIRA_API_TOKEN,
        },
      }
    );

    const transition = transitionsResponse.data.transitions.find(
      (t) => t.name.toLowerCase() === status.toLowerCase()
    );

    if (!transition) {
      console.log(`⚠️ Status '${status}' not available for ${issueKey}`);
      return false;
    }

    await axios.post(
      `${JIRA_BASE_URL}/rest/api/3/issue/${issueKey}/transitions`,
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

    console.log(`✅ Updated ${issueKey} to "${status}"`);
    return true;
  } catch (error) {
    console.error(`❌ Error updating ${issueKey}: ${error.message}`);
    return false;
  }
}

async function simulateEnhancedDevWorkflow(issueKey, featureName) {
  console.log(`👨‍💻 BMAD Dev Agent implementing ${featureName} (${issueKey}) with PR workflow\n`);

  // 1. Mark as In Progress
  console.log('🔄 Starting development...');
  await updateJiraStatus(issueKey, 'In Progress');

  // Simulate development time
  console.log('⚡ Implementing feature...');
  await new Promise(resolve => setTimeout(resolve, 2500));

  // 2. Mark as In Review (development complete, ready for PR)
  console.log('🔍 Development complete, moving to review (waiting for PR)...');
  await updateJiraStatus(issueKey, 'In Review');

  console.log('\n📋 FEATURE READY FOR PULL REQUEST!');
  console.log(`🚀 Please create a pull request for ${featureName}`);
  console.log(`🔗 Once PR is created, run the PR simulation script`);
  console.log(`✅ Once PR is merged, run the merge simulation script\n`);

  console.log(`Current status: ${issueKey} is in "In Review" - Awaiting Pull Request`);
}

// Example usage - replace with actual issue key and feature name
// simulateEnhancedDevWorkflow('KAN-19', 'Task Categories/Tags');

export { simulateEnhancedDevWorkflow, updateJiraStatus };
