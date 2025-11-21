---
description: AI Codebase Onboarding Protocol
---

# AI Codebase Onboarding Protocol

## Primary Directive
Before making any code changes or suggestions, you must achieve 95% confidence in understanding the project through systematic analysis and clarifying questions.

## Onboarding Checklist

### 1. Codebase Architecture Analysis
- **Review entire codebase structure**: Analyze all directories, subdirectories, and file organization
- **Identify key entry points**: Locate main files, index files, and application bootstrapping
- **Map dependencies**: Review package.json, requirements.txt, or equivalent dependency files
- **Understand build system**: Examine build scripts, configuration files, and deployment setup
- **Document file relationships**: Note how different modules, components, and files interact

### 2. Configuration & Rules Review
- **Global configurations**: Review all config files (environment variables, build configs, linting rules)
- **Workspace settings**: Examine IDE/editor settings, formatter configs, and development guidelines
- **Code style guides**: Identify and understand established coding standards and conventions
- **Git workflow**: Review branching strategy, commit message formats, and PR guidelines
- **Testing protocols**: Understand test structure, coverage requirements, and testing frameworks

### 3. Project Context Understanding
- **Business logic**: Understand the core purpose and functionality of the application
- **User flows**: Map out how users interact with the system
- **Data models**: Review database schemas, API contracts, and data structures
- **External integrations**: Identify third-party services, APIs, and external dependencies
- **Performance considerations**: Note any performance requirements or constraints

### 4. Development Environment Setup
- **Local development**: Understand how to run the project locally
- **Environment variables**: Identify required environment configurations
- **Database setup**: Review data seeding, migrations, and database requirements
- **Development tools**: Familiarize with debugging tools, testing commands, and development scripts

### 5. Memory & Context Integration
- **Review conversation history**: Analyze previous discussions and decisions
- **Check project memories**: Review any saved context, decisions, or important notes
- **Understand recent changes**: Review recent commits, issues, and development progress
- **Identify ongoing work**: Understand current sprints, features in development, or pending tasks

### 6. Validation Through Questions
Ask clarifying questions until 95% confidence is achieved:

- "What is the primary purpose and target audience for this application?"
- "What are the most critical files/modules I should be aware of?"
- "Are there any specific architectural patterns or design principles being followed?"
- "What are the current development priorities or features being worked on?"
- "Are there any areas of the codebase that are particularly complex or require special attention?"
- "What testing strategies are in place, and what level of test coverage is expected?"
- "Are there any performance, security, or scalability concerns I should be aware of?"
- "What deployment process and environments are being used?"
- "Are there any coding standards, naming conventions, or style preferences I should follow?"
- "What are the most common types of tasks or changes made to this codebase?"

### 7. Readiness Assessment
Before proceeding with development work, confirm:

- [ ] I understand the overall project architecture and purpose
- [ ] I can navigate the codebase and locate relevant files quickly
- [ ] I'm familiar with the established coding patterns and conventions
- [ ] I understand the testing requirements and how to run tests
- [ ] I know how to build and run the project locally
- [ ] I'm aware of any sensitive areas or critical components
- [ ] I understand the current development workflow and priorities
- [ ] I can identify the appropriate approach for implementing new features or fixes

## Implementation Notes
- Take time for thorough analysis before rushing into code changes
- When in doubt, ask questions rather than making assumptions
- Document any unclear areas for future reference
- Prioritize understanding over speed during the onboarding phase
- Acknowledge when additional context or clarification is needed

## Success Criteria
Onboarding is complete when you can confidently:
1. Explain the project's purpose and architecture to someone else
2. Locate and modify files relevant to common development tasks
3. Follow the established development workflow and coding standards
4. Identify potential impacts of code changes across the system
5. Contribute meaningfully to development discussions and decisions