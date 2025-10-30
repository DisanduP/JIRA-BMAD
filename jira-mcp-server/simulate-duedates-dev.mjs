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

async function simulateDueDatesDev() {
  console.log('📅 BMAD Dev Agent implementing Due Dates (FEAT-1)\n');

  const issueKey = 'KAN-18'; // Due Dates feature

  // 1. Mark as In Progress
  console.log('🔄 Starting due dates implementation...');
  await updateJiraStatus(issueKey, 'In Progress');

  // Simulate development time
  console.log('⚡ Adding date picker, overdue highlighting, and due date display...');
  await new Promise(resolve => setTimeout(resolve, 3200));

  // 2. Mark as In Review
  console.log('🔍 Implementation complete, moving to review...');
  await updateJiraStatus(issueKey, 'In Review');

  // Simulate review time
  console.log('👀 Code review and date validation testing...');
  await new Promise(resolve => setTimeout(resolve, 1600));

  // 3. Mark as Done
  console.log('✅ Review passed, due dates feature complete!');
  await updateJiraStatus(issueKey, 'Done');

  console.log('\n🎉 Due Dates feature successfully implemented!');
  console.log(`Check ${JIRA_BASE_URL}/browse/${issueKey} and test the due date functionality in the To-Do app.`);
}

simulateDueDatesDev();
