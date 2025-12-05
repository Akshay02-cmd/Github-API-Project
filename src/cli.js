import readline from 'readline';
import githubService from './services/githubService.js';
import cacheService from './services/cacheService.js';
import { APIError, NetworkError, TimeoutError, ValidationError } from './errors/index.js';

class CLI {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  showWelcome() {
    console.clear();
    console.log('__________________________________________________________');   
    console.log('|     GitHub API Integration - CLI Interface              |');
    console.log('|_________________________________________________________|');
    console.log('');
  }

  showMenu() {
    console.log('\n📋 Main Menu:');
    console.log('  1. List user repositories');
    console.log('  2. Get repository details');
    console.log('  3. Search repositories (with filters)');
    console.log('  4. Get repository by ID');
    console.log('  5. Cache management');
    console.log('  6. Exit');
    console.log('');
  }

  prompt(question) {
    return new Promise(resolve => {
      this.rl.question(question, answer => {
        resolve(answer.trim());
      });
    });
  }

  handleError(error) {
    console.error('\n❌ Error:');
    
    if (error instanceof ValidationError) {
      console.error(`  Validation failed: ${error.message}`);
      if (error.field) console.error(`  Field: ${error.field}`);
    } else if (error instanceof TimeoutError) {
      console.error(`  Request timeout: ${error.message}`);
    } else if (error instanceof NetworkError) {
      console.error(`  Network error: ${error.message}`);
    } else if (error instanceof APIError) {
      console.error(`  API error (${error.statusCode}): ${error.message}`);
    } else {
      console.error(`  ${error.message}`);
    }
    
    console.log('');
  }

  displayRepos(repos) {
    if (repos.length === 0) {
      console.log('\n📭 No repositories found.');
      return;
    }

    console.log(`\n📦 Found ${repos.length} repositories:\n`);
    console.log('─'.repeat(80));
    
    repos.forEach((repo, index) => {
      console.log(`${index + 1}. ${repo.name}`);
      console.log(`   ID: ${repo.id} | ⭐ ${repo.stars} | 🍴 ${repo.forks} | 📝 ${repo.language || 'N/A'}`);
      if (repo.description) {
        const desc = repo.description.length > 60 
          ? repo.description.substring(0, 57) + '...'
          : repo.description;
        console.log(`   ${desc}`);
      }
      console.log(`   🔗 ${repo.url}`);
      console.log('─'.repeat(80));
    });
  }

  displayRepoDetails(repo) {
    console.log('\n📊 Repository Details:\n');
    console.log('═'.repeat(80));
    console.log(`Name:          ${repo.name}`);
    console.log(`Full Name:     ${repo.full_name}`);
    console.log(`Owner:         ${repo.owner.login}`);
    console.log(`Description:   ${repo.description || 'No description'}`);
    console.log(`Language:      ${repo.language || 'N/A'}`);
    console.log(`Stars:         ⭐ ${repo.stars}`);
    console.log(`Forks:         🍴 ${repo.forks}`);
    console.log(`Watchers:      👁  ${repo.watchers}`);
    console.log(`Open Issues:   🐛 ${repo.open_issues}`);
    console.log(`License:       ${repo.license}`);
    console.log(`Is Fork:       ${repo.is_fork ? 'Yes' : 'No'}`);
    console.log(`Visibility:    ${repo.visibility}`);
    console.log(`Created:       ${new Date(repo.created_at).toLocaleDateString()}`);
    console.log(`Last Updated:  ${new Date(repo.updated_at).toLocaleDateString()}`);
    
    if (repo.topics && repo.topics.length > 0) {
      console.log(`Topics:        ${repo.topics.join(', ')}`);
    }
    
    if (repo.homepage) {
      console.log(`Homepage:      ${repo.homepage}`);
    }
    
    console.log(`URL:           ${repo.url}`);
    console.log(`Clone URL:     ${repo.clone_url}`);
    console.log('═'.repeat(80));
  }

  async listUserRepos() {
    try {
      const username = await this.prompt('Enter GitHub username: ');
      if (!username) {
        console.log('❌ Username is required.');
        return;
      }

      console.log(`\n🔍 Fetching repositories for ${username}...`);
      const repos = await githubService.getUserRepositories(username);
      const formatted = githubService.formatRepositoryList(repos);
      this.displayRepos(formatted);

    } catch (error) {
      this.handleError(error);
    }
  }

  async getRepoDetails() {
    try {
      const owner = await this.prompt('Enter repository owner: ');
      const repoName = await this.prompt('Enter repository name: ');

      if (!owner || !repoName) {
        console.log('❌ Both owner and repository name are required.');
        return;
      }

      console.log(`\n🔍 Fetching details for ${owner}/${repoName}...`);
      const repo = await githubService.getRepository(owner, repoName);
      const formatted = githubService.formatRepositoryDetail(repo);
      this.displayRepoDetails(formatted);

    } catch (error) {
      this.handleError(error);
    }
  }

  async searchRepos() {
    try {
      const username = await this.prompt('Enter GitHub username: ');
      if (!username) {
        console.log('❌ Username is required.');
        return;
      }

      console.log('\n🔧 Available filters (press Enter to skip):');
      const language = await this.prompt('  Language (e.g., JavaScript, Python): ');
      const minStars = await this.prompt('  Minimum stars: ');
      const search = await this.prompt('  Search term (name/description): ');
      const sortBy = await this.prompt('  Sort by (stars/forks/updated_at): ');
      const order = await this.prompt('  Order (asc/desc): ');
      const limit = await this.prompt('  Limit results: ');

      const filters = {};
      if (language) filters.language = language;
      if (minStars) filters.minStars = minStars;
      if (search) filters.search = search;
      if (sortBy) filters.sortBy = sortBy;
      if (order) filters.order = order;
      if (limit) filters.limit = limit;

      console.log(`\n🔍 Searching repositories...`);
      const repos = await githubService.getUserRepositories(username);
      const filtered = githubService.filterRepositories(repos, filters);
      const formatted = githubService.formatRepositoryList(filtered);

      console.log(`\n📊 Applied filters:`, JSON.stringify(filters, null, 2));
      this.displayRepos(formatted);

    } catch (error) {
      this.handleError(error);
    }
  }

  async getRepoById() {
    try {
      const username = await this.prompt('Enter GitHub username: ');
      const id = await this.prompt('Enter repository ID: ');

      if (!username || !id) {
        console.log('❌ Both username and ID are required.');
        return;
      }

      const repoId = parseInt(id);
      if (isNaN(repoId)) {
        console.log('❌ Invalid ID. Must be a number.');
        return;
      }

      console.log(`\n🔍 Searching for repository with ID ${repoId}...`);
      const repos = await githubService.getUserRepositories(username);
      const repo = repos.find(r => r.id === repoId);

      if (!repo) {
        console.log(`❌ Repository with ID ${repoId} not found.`);
        return;
      }

      const formatted = githubService.formatRepositoryDetail(repo);
      this.displayRepoDetails(formatted);

    } catch (error) {
      this.handleError(error);
    }
  }

  async cacheManagement() {
    console.log('\n💾 Cache Management:');
    console.log('  1. View cache statistics');
    console.log('  2. Clear cache');
    console.log('  3. Back to main menu');

    const choice = await this.prompt('\nEnter your choice (1-3): ');

    switch (choice) {
      case '1':
        await this.viewCacheStats();
        break;
      case '2':
        await this.clearCache();
        break;
      case '3':
        return;
      default:
        console.log('❌ Invalid choice.');
    }
  }

  async viewCacheStats() {
    try {
      const stats = await cacheService.getStats();
      console.log('\n📊 Cache Statistics:');
      console.log(`  Total files:    ${stats.total}`);
      console.log(`  Valid entries:  ${stats.valid}`);
      console.log(`  Expired:        ${stats.expired}`);
      console.log(`  TTL:            ${cacheService.ttl / 1000}s`);
      console.log(`  Directory:      ${cacheService.cacheDir}`);
    } catch (error) {
      this.handleError(error);
    }
  }

  async clearCache() {
    const confirm = await this.prompt('\n⚠️  Are you sure you want to clear all cache? (yes/no): ');
    
    if (confirm.toLowerCase() === 'yes') {
      try {
        const count = await cacheService.clear();
        console.log(`✓ Cache cleared successfully. Deleted ${count} files.`);
      } catch (error) {
        this.handleError(error);
      }
    } else {
      console.log('❌ Cache clear cancelled.');
    }
  }

  async run() {
    this.showWelcome();

    while (true) {
      this.showMenu();
      const choice = await this.prompt('Enter your choice (1-6): ');

      switch (choice) {
        case '1':
          await this.listUserRepos();
          break;
        case '2':
          await this.getRepoDetails();
          break;
        case '3':
          await this.searchRepos();
          break;
        case '4':
          await this.getRepoById();
          break;
        case '5':
          await this.cacheManagement();
          break;
        case '6':
          console.log('\n👋 Thank you for using GitHub API Integration!\n');
          this.rl.close();
          process.exit(0);
        default:
          console.log('❌ Invalid choice. Please enter a number between 1-6.');
      }

      await this.prompt('\nPress Enter to continue...');
    }
  }
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  const cli = new CLI();
  cli.run().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export default CLI;