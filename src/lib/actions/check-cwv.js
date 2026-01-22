'use strict';

module.exports = function (settings) {
    // Production Guard
    if (turbine.buildInfo.environment === 'production') {
        console.log('[CWV Extension] Skipping execution in Production environment.');
        return;
    }

    var extensionSettings = turbine.getExtensionSettings();
    var apiKey = extensionSettings.apiKey;
    var liveUrl = extensionSettings.liveUrl;
    var testUrl = extensionSettings.testUrl;
    var apiEndpoint = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';

    // Helper function to fetch PSI data
    var fetchPsi = function (urlToMeasure) {
        var requestUrl = apiEndpoint + '?url=' + encodeURIComponent(urlToMeasure) + '&key=' + apiKey;
        ['PERFORMANCE', 'ACCESSIBILITY', 'BEST_PRACTICES', 'SEO'].forEach(function (cat) {
            requestUrl += '&category=' + cat;
        });
        return fetch(requestUrl).then(function (res) { return res.json(); });
    };

    console.log('[CWV Extension] Starting Comparative Analysis...');
    console.log('Live (Baseline):', liveUrl);
    console.log('Test (Candidate):', testUrl);

    // Fetch both in parallel
    Promise.all([
        fetchPsi(liveUrl),
        fetchPsi(testUrl)
    ]).then(function (results) {
        var liveData = results[0];
        var testData = results[1];

        if (!liveData.lighthouseResult || !testData.lighthouseResult) {
            console.error('[CWV Extension] Failed to get valid lighthouse results', results);
            return;
        }

        // Extract Scores
        var extractScores = function (data) {
            var cats = data.lighthouseResult.categories;
            return {
                performance: cats.performance.score * 100,
                accessibility: cats.accessibility.score * 100,
                'best-practices': cats['best-practices'].score * 100,
                seo: cats.seo.score * 100
            };
        };

        var liveScores = extractScores(liveData);
        var testScores = extractScores(testData);

        // Compare and Highlight Regressions
        var comparison = {};
        var regressions = [];

        Object.keys(liveScores).forEach(function (key) {
            var diff = testScores[key] - liveScores[key];
            comparison[key] = {
                live: liveScores[key],
                test: testScores[key],
                diff: diff
            };
            if (diff < 0) {
                regressions.push(key + ' dropped by ' + Math.abs(diff).toFixed(1) + ' points');
            }
        });

        console.log('[CWV Extension] Comparative Report:');
        console.table(comparison);

        if (regressions.length > 0) {
            console.warn('⚠️ Performance Regressions Detected:', regressions.join(', '));
        } else {
            console.log('✅ No regressions detected.');
        }

        // Dispatch Event
        var event = new CustomEvent('cwv-comparison-complete', {
            detail: {
                live: liveScores,
                test: testScores,
                comparison: comparison,
                regressions: regressions
            }
        });
        window.dispatchEvent(event);

    }).catch(function (err) {
        console.error('[CWV Extension] Error during comparative analysis:', err);
    });
};
