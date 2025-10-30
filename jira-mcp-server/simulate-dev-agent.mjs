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

async function simulateDevAgent() {
  console.log('👨‍💻 BMAD Dev Agent starting work on FR1: Add New Task Functionality\n');

  const issueKey = 'KAN-5'; // The Add Task feature

  // 1. Mark as In Progress
  console.log('🔄 Starting development...');
  await updateJiraStatus(issueKey, 'In Progress');

  // Simulate development time
  console.log('⚡ Implementing add task functionality...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 2. Mark as In Review
  console.log('🔍 Code complete, moving to review...');
  await updateJiraStatus(issueKey, 'In Review');

  // Simulate review time
  console.log('👀 Undergoing code review...');
  await new Promise(resolve => setTimeout(resolve, 1000));

  // 3. Mark as Done
  console.log('✅ Review passed, marking as complete...');
  await updateJiraStatus(issueKey, 'Done');

  console.log('\n🎉 Feature implementation complete!');
  console.log(`Check ${JIRA_BASE_URL}/browse/${issueKey} to see the progress.`);
}

simulateDevAgent();
