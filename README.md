# Adobe Launch Core Web Vitals Extension

An Adobe Experience Platform Launch (Data Collection) extension that integrates with Google PageSpeed Insights (PSI) to measure and compare Core Web Vitals (CWV) and other metrics between your Live environment and a Test environment.

## Features

-   **Comparative Analysis**: Runs PSI checks against a "Live" URL (Baseline) and a "Test" URL concurrently.
-   **Detailed Reporting**: Fetches scores for **Performance**, **Accessibility**, **Best Practices**, and **SEO**.
-   **Regression Detection**: Automatically highlights any metrics where the Test site performs worse than the Live site.
-   **Production Guard**: Automatically detects if the rule is running in a `production` environment and skips execution to prevent API usage and performance impact on your live site.
-   **Custom Events**: Dispatches a `cwv-comparison-complete` event with detailed data for further processing or custom logging.

## Installation & Configuration

1.  **Install the Extension**: Upload the package to your Adobe Launch property.
2.  **Configure**:
    *   **Google PageSpeed Insights API Key**: Your API key from Google Cloud Console.
    *   **Live Site URL (Baseline)**: The URL of your current production site (e.g., `https://www.example.com`).
    *   **Test Site URL**: The URL of the environment you are testing (e.g., `https://staging.example.com` or a local development URL).

## Usage

1.  Create a Rule in Adobe Launch (e.g., triggered on "Library Loaded" or "DOM Ready").
2.  Add the **Check CWV** action to the rule.
3.  Save and build your library to a **Development** or **Staging** environment.
4.  Visit your test site. The extension will:
    *   Fetch PSI reports for both configured URLs.
    *   Log a comparative table to the updated browser console.
    *   Warn if any regressions are detected.

## Development

-   **Build**: `npm run package` (Uses `@adobe/reactor-packager`)
-   **Sandbox**: `npm run sandbox` (Uses `@adobe/reactor-sandbox`)
