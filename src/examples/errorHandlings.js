// Example 1: Invalid Username
try {
  await githubService.getUserRepositories(''); // Empty username
} catch (error) {
  // ValidationError: Username is required and must be a string
}

try {
  await githubService.getUserRepositories('invalid@username!'); // Invalid format
} catch (error) {
  // ValidationError: Invalid GitHub username format
}

// Example 2: Network Failures
try {
  // Simulate network being down
  await githubService.getUserRepositories('octocat');
} catch (error) {
  // NetworkError: Unable to reach GitHub API. Check your internet connection.
}

// Example 3: Timeout Errors
try {
  // Request takes longer than configured timeout (10 seconds)
  await githubService.getUserRepositories('octocat');
} catch (error) {
  // TimeoutError: Request timeout after 10000ms
}

// Example 4: API Errors
try {
  await githubService.getUserRepositories('nonexistentuser12345678'); // 404
} catch (error) {
  // APIError: Resource not found
}

try {
  // Rate limit exceeded (403)
  await githubService.getUserRepositories('octocat');
} catch (error) {
  // APIError: GitHub API rate limit exceeded. Please wait or add a GitHub token.
}

try {
  // Invalid token (401)
  await githubService.getUserRepositories('octocat');
} catch (error) {
  // APIError: Unauthorized: Invalid GitHub token
}

// Example 5: Invalid Responses
try {
  // Malformed API response
  await githubService.getUserRepositories('octocat');
} catch (error) {
  // ValidationError: Invalid response format: expected array
}

// Example 6: Repository Not Found
try {
  await githubService.getRepository('octocat', 'nonexistentrepo');
} catch (error) {
  // APIError: Resource not found (404)
}
