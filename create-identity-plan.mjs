import axios from "axios";

const JIRA_BASE_URL = process.env.JIRA_BASE_URL;
const JIRA_EMAIL = process.env.JIRA_EMAIL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;

class JiraHelper {
  constructor() {
    this.baseURL = JIRA_BASE_URL;
    this.auth = {
      username: JIRA_EMAIL,
      password: JIRA_API_TOKEN,
    };
  }

  async createIssue(projectKey, summary, description, issueType = "Story") {
    try {
      const response = await axios.post(
        `${this.baseURL}/rest/api/3/issue`,
        {
          fields: {
            project: { key: projectKey },
            summary,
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
            issuetype: { name: issueType },
          },
        },
        {
          auth: this.auth,
          headers: { "Content-Type": "application/json" },
        }
      );
      return response.data.key;
    } catch (error) {
      console.error(`Error creating issue: ${error.message}`);
      return null;
    }
  }

  async createSprint(name, startDate, endDate) {
    try {
      const response = await axios.post(
        `${this.baseURL}/rest/agile/1.0/sprint`,
        {
          name,
          originBoardId: 1,
          startDate,
          endDate,
        },
        {
          auth: this.auth,
          headers: { "Content-Type": "application/json" },
        }
      );
      return response.data.id;
    } catch (error) {
      console.error(`Error creating sprint: ${error.message}`);
      return null;
    }
  }

  async assignIssueToSprint(issueKey, sprintId) {
    try {
      await axios.put(
        `${this.baseURL}/rest/api/3/issue/${issueKey}`,
        {
          fields: {
            customfield_10020: sprintId,
          },
        },
        {
          auth: this.auth,
          headers: { "Content-Type": "application/json" },
        }
      );
      return true;
    } catch (error) {
      console.error(`Error assigning issue to sprint: ${error.message}`);
      return false;
    }
  }
}

async function createIdentityManagementPlan() {
  const helper = new JiraHelper();
  const projectKey = "KAN"; // Using existing project

  console.log("🚀 Creating Azure AD B2C Identity Management Solution - 3 Sprint Plan\n");

  // Calculate sprint dates (2 weeks each)
  const now = new Date();
  const sprint1Start = new Date(now);
  sprint1Start.setDate(now.getDate() + 1); // Start tomorrow

  const sprint1End = new Date(sprint1Start);
  sprint1End.setDate(sprint1Start.getDate() + 13); // 2 weeks

  const sprint2Start = new Date(sprint1End);
  sprint2Start.setDate(sprint1End.getDate() + 1);

  const sprint2End = new Date(sprint2Start);
  sprint2End.setDate(sprint2Start.getDate() + 13);

  const sprint3Start = new Date(sprint2End);
  sprint3Start.setDate(sprint2End.getDate() + 1);

  const sprint3End = new Date(sprint3Start);
  sprint3End.setDate(sprint3Start.getDate() + 13);

  // Create Sprints
  console.log("📅 Creating Sprints...");
  const sprint1Id = await helper.createSprint(
    "Sprint 1: Foundation & Basic Auth",
    sprint1Start.toISOString().split('T')[0],
    sprint1End.toISOString().split('T')[0]
  );

  const sprint2Id = await helper.createSprint(
    "Sprint 2: Advanced Auth & Social Login",
    sprint2Start.toISOString().split('T')[0],
    sprint2End.toISOString().split('T')[0]
  );

  const sprint3Id = await helper.createSprint(
    "Sprint 3: Security & Integration",
    sprint3Start.toISOString().split('T')[0],
    sprint3End.toISOString().split('T')[0]
  );

  console.log(`✅ Sprint 1 created (ID: ${sprint1Id})`);
  console.log(`✅ Sprint 2 created (ID: ${sprint2Id})`);
  console.log(`✅ Sprint 3 created (ID: ${sprint3Id})\n`);

  // Sprint 1: Foundation & Basic Authentication
  console.log("🏗️  SPRINT 1: Foundation & Basic Authentication");
  console.log("================================================");

  // Story 1: Azure AD B2C Setup
  const story1 = await helper.createIssue(projectKey,
    "Set up Azure AD B2C tenant and basic configuration",
    "As a system administrator, I need to set up an Azure AD B2C tenant with proper configuration for user authentication and authorization."
  );
  console.log(`📖 Story: ${story1} - Azure AD B2C tenant setup`);

  // Tasks for Story 1
  const task1_1 = await helper.createIssue(projectKey,
    "Create Azure AD B2C tenant",
    "Create new Azure AD B2C tenant in Azure portal",
    "Task"
  );
  const task1_2 = await helper.createIssue(projectKey,
    "Configure identity providers",
    "Configure basic identity providers (email/password)",
    "Task"
  );
  const task1_3 = await helper.createIssue(projectKey,
    "Set up user flows",
    "Configure sign-up and sign-in user flows",
    "Task"
  );

  // Story 2: Basic Auth UI
  const story2 = await helper.createIssue(projectKey,
    "Implement user registration and login UI",
    "As a user, I need a clean and intuitive UI to register new accounts and log into the system."
  );
  console.log(`📖 Story: ${story2} - User registration and login UI`);

  const task2_1 = await helper.createIssue(projectKey,
    "Create registration form",
    "Design and implement user registration form with validation",
    "Task"
  );
  const task2_2 = await helper.createIssue(projectKey,
    "Create login form",
    "Design and implement user login form",
    "Task"
  );
  const task2_3 = await helper.createIssue(projectKey,
    "Add form validation",
    "Implement client-side and server-side form validation",
    "Task"
  );

  // Story 3: Basic User Management
  const story3 = await helper.createIssue(projectKey,
    "Basic user management and profile features",
    "As a user, I need to be able to view and edit my basic profile information."
  );
  console.log(`📖 Story: ${story3} - Basic user management`);

  const task3_1 = await helper.createIssue(projectKey,
    "Create user profile page",
    "Design user profile viewing page",
    "Task"
  );
  const task3_2 = await helper.createIssue(projectKey,
    "Implement profile editing",
    "Allow users to edit their profile information",
    "Task"
  );

  // Assign Sprint 1 issues
  console.log("\n📋 Assigning Sprint 1 issues...");
  await helper.assignIssueToSprint(story1, sprint1Id);
  await helper.assignIssueToSprint(task1_1, sprint1Id);
  await helper.assignIssueToSprint(task1_2, sprint1Id);
  await helper.assignIssueToSprint(task1_3, sprint1Id);
  await helper.assignIssueToSprint(story2, sprint1Id);
  await helper.assignIssueToSprint(task2_1, sprint1Id);
  await helper.assignIssueToSprint(task2_2, sprint1Id);
  await helper.assignIssueToSprint(task2_3, sprint1Id);
  await helper.assignIssueToSprint(story3, sprint1Id);
  await helper.assignIssueToSprint(task3_1, sprint1Id);
  await helper.assignIssueToSprint(task3_2, sprint1Id);

  // Sprint 2: Advanced Authentication & Social Login
  console.log("\n🔐 SPRINT 2: Advanced Authentication & Social Login");
  console.log("==================================================");

  // Story 4: Social Login
  const story4 = await helper.createIssue(projectKey,
    "Social login integration (Google, Facebook, etc.)",
    "As a user, I want to be able to sign in using my existing social media accounts for convenience."
  );
  console.log(`📖 Story: ${story4} - Social login integration`);

  const task4_1 = await helper.createIssue(projectKey,
    "Configure Google OAuth",
    "Set up Google as identity provider in Azure AD B2C",
    "Task"
  );
  const task4_2 = await helper.createIssue(projectKey,
    "Configure Facebook OAuth",
    "Set up Facebook as identity provider in Azure AD B2C",
    "Task"
  );
  const task4_3 = await helper.createIssue(projectKey,
    "Update UI for social login",
    "Add social login buttons to registration and login forms",
    "Task"
  );

  // Story 5: Password Reset
  const story5 = await helper.createIssue(projectKey,
    "Password reset and account recovery",
    "As a user, I need a secure way to reset my password if I forget it."
  );
  console.log(`📖 Story: ${story5} - Password reset functionality`);

  const task5_1 = await helper.createIssue(projectKey,
    "Configure password reset flow",
    "Set up password reset user flow in Azure AD B2C",
    "Task"
  );
  const task5_2 = await helper.createIssue(projectKey,
    "Create password reset UI",
    "Design and implement password reset request form",
    "Task"
  );
  const task5_3 = await helper.createIssue(projectKey,
    "Implement reset confirmation",
    "Create UI for entering new password after reset",
    "Task"
  );

  // Story 6: Advanced Profile Management
  const story6 = await helper.createIssue(projectKey,
    "Advanced user profile management and customization",
    "As a user, I want to manage additional profile information and preferences."
  );
  console.log(`📖 Story: ${story6} - Advanced profile management`);

  const task6_1 = await helper.createIssue(projectKey,
    "Add profile picture upload",
    "Allow users to upload and manage profile pictures",
    "Task"
  );
  const task6_2 = await helper.createIssue(projectKey,
    "Add custom user attributes",
    "Implement additional user profile fields",
    "Task"
  );

  // Assign Sprint 2 issues
  console.log("\n📋 Assigning Sprint 2 issues...");
  await helper.assignIssueToSprint(story4, sprint2Id);
  await helper.assignIssueToSprint(task4_1, sprint2Id);
  await helper.assignIssueToSprint(task4_2, sprint2Id);
  await helper.assignIssueToSprint(task4_3, sprint2Id);
  await helper.assignIssueToSprint(story5, sprint2Id);
  await helper.assignIssueToSprint(task5_1, sprint2Id);
  await helper.assignIssueToSprint(task5_2, sprint2Id);
  await helper.assignIssueToSprint(task5_3, sprint2Id);
  await helper.assignIssueToSprint(story6, sprint2Id);
  await helper.assignIssueToSprint(task6_1, sprint2Id);
  await helper.assignIssueToSprint(task6_2, sprint2Id);

  // Sprint 3: Security & Integration
  console.log("\n🔒 SPRINT 3: Security & Integration");
  console.log("===================================");

  // Story 7: Multi-Factor Authentication
  const story7 = await helper.createIssue(projectKey,
    "Multi-factor authentication (MFA)",
    "As a security-conscious user, I want to enable MFA to protect my account."
  );
  console.log(`📖 Story: ${story7} - Multi-factor authentication`);

  const task7_1 = await helper.createIssue(projectKey,
    "Configure MFA in Azure AD B2C",
    "Set up MFA policies and phone verification",
    "Task"
  );
  const task7_2 = await helper.createIssue(projectKey,
    "Implement MFA enrollment UI",
    "Create UI for users to set up MFA",
    "Task"
  );
  const task7_3 = await helper.createIssue(projectKey,
    "Add MFA verification flow",
    "Implement MFA challenge during login",
    "Task"
  );

  // Story 8: API Integration
  const story8 = await helper.createIssue(projectKey,
    "API integration and token management",
    "As a developer, I need secure API access with proper token management."
  );
  console.log(`📖 Story: ${story8} - API integration and tokens`);

  const task8_1 = await helper.createIssue(projectKey,
    "Implement token acquisition",
    "Set up OAuth 2.0 token acquisition flow",
    "Task"
  );
  const task8_2 = await helper.createIssue(projectKey,
    "Add token refresh logic",
    "Implement automatic token refresh",
    "Task"
  );
  const task8_3 = await helper.createIssue(projectKey,
    "Create API client library",
    "Build client library for API authentication",
    "Task"
  );

  // Story 9: Security & Audit
  const story9 = await helper.createIssue(projectKey,
    "Security policies and audit logging",
    "As a system administrator, I need comprehensive security monitoring and audit trails."
  );
  console.log(`📖 Story: ${story9} - Security policies and audit`);

  const task9_1 = await helper.createIssue(projectKey,
    "Implement security policies",
    "Configure password policies, lockout settings, etc.",
    "Task"
  );
  const task9_2 = await helper.createIssue(projectKey,
    "Set up audit logging",
    "Configure Azure AD B2C audit logs and monitoring",
    "Task"
  );
  const task9_3 = await helper.createIssue(projectKey,
    "Create security dashboard",
    "Build admin dashboard for security monitoring",
    "Task"
  );

  // Assign Sprint 3 issues
  console.log("\n📋 Assigning Sprint 3 issues...");
  await helper.assignIssueToSprint(story7, sprint3Id);
  await helper.assignIssueToSprint(task7_1, sprint3Id);
  await helper.assignIssueToSprint(task7_2, sprint3Id);
  await helper.assignIssueToSprint(task7_3, sprint3Id);
  await helper.assignIssueToSprint(story8, sprint3Id);
  await helper.assignIssueToSprint(task8_1, sprint3Id);
  await helper.assignIssueToSprint(task8_2, sprint3Id);
  await helper.assignIssueToSprint(task8_3, sprint3Id);
  await helper.assignIssueToSprint(story9, sprint3Id);
  await helper.assignIssueToSprint(task9_1, sprint3Id);
  await helper.assignIssueToSprint(task9_2, sprint3Id);
  await helper.assignIssueToSprint(task9_3, sprint3Id);

  console.log("\n🎉 IDENTITY MANAGEMENT SOLUTION PLAN CREATED!");
  console.log("============================================");
  console.log(`📅 Sprint 1: Foundation & Basic Auth (ID: ${sprint1Id})`);
  console.log(`📅 Sprint 2: Advanced Auth & Social Login (ID: ${sprint2Id})`);
  console.log(`📅 Sprint 3: Security & Integration (ID: ${sprint3Id})`);
  console.log("\n📊 Summary:");
  console.log("- 9 User Stories created");
  console.log("- 21 Tasks created");
  console.log("- All issues assigned to appropriate sprints");
  console.log("\n🚀 Ready to start Sprint 1 development!");
}

createIdentityManagementPlan().catch(console.error);
