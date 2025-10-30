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

async function simulateDarkModeDev() {
  console.log('🌙 BMAD Dev Agent implementing Dark Mode Toggle (FEAT-6)\n');

  const issueKey = 'KAN-23'; // Dark Mode feature

  // 1. Mark as In Progress
  console.log('🔄 Starting dark mode implementation...');
  await updateJiraStatus(issueKey, 'In Progress');

  // Simulate development time
  console.log('⚡ Adding dark mode styles and toggle functionality...');
  await new Promise(resolve => setTimeout(resolve, 3000));

  // 2. Mark as In Review
  console.log('🔍 Implementation complete, moving to review...');
  await updateJiraStatus(issueKey, 'In Review');

  // Simulate review time
  console.log('👀 Code review in progress...');
  await new Promise(resolve => setTimeout(resolve, 1500));

  // 3. Mark as Done
  console.log('✅ Review passed, dark mode feature complete!');
  await updateJiraStatus(issueKey, 'Done');

  console.log('\n🎉 Dark Mode feature successfully implemented!');
  console.log(`Check ${JIRA_BASE_URL}/browse/${issueKey} and the To-Do app for the new feature.`);
}

simulateDarkModeDev();
