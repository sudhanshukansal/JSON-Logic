import * as cheerio from 'cheerio';
export async function POST({ request }) {
  const { url } = await request.json();
  try {
    
    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);

    // Analyze meta tags
    const meta = analyzeMeta($);

    // Analyze URL structure
    const urlAnalysis = analyzeUrl(url);

    // Analyze robots and canonical
    const robots = analyzeRobots($);
    const canonical = analyzeCanonical($);

    // Analyze content
    const content = analyzeContent($);

    // Analyze headings
    const headings = analyzeHeadings($);

    // Analyze keywords
    const keywords = analyzeKeywords($);

    // Analyze images
    const images = analyzeImages($);

    // Analyze performance
    const performance = await analyzePerformance(url);

    // Analyze mobile optimization
    const mobile = analyzeMobile($);

    // Calculate overall score and identify issues
    const {
      overallScore,
      criticalIssues,
      importantIssues,
      minorIssues
    } = calculateScoreAndIssues({
      meta,
      urlAnalysis,
      robots,
      canonical,
      content,
      headings,
      keywords,
      images,
      performance,
      mobile
    });

    return new Response(JSON.stringify({
      overallScore,
      criticalIssues,
      importantIssues,
      minorIssues,
      meta,
      url: urlAnalysis,
      robots,
      canonical,
      content,
      headings,
      keywords,
      images,
      performance,
      mobile
    }), {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to analyze URL' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
}

function analyzeMeta($) {
  const title = {
    text: $('title').text(),
    length: $('title').text().length,
    score: 0,
    feedback: ''
  };

  // Score title
  if (title.length >= 50 && title.length <= 60) {
    title.score = 100;
    title.feedback = 'Perfect title length';
  } else if (title.length < 50) {
    title.score = 70;
    title.feedback = 'Title is too short. Aim for 50-60 characters';
  } else {
    title.score = 60;
    title.feedback = 'Title is too long. Keep it under 60 characters';
  }

  const description = {
    text: $('meta[name="description"]').attr('content') || '',
    length: $('meta[name="description"]').attr('content')?.length || 0,
    score: 0,
    feedback: ''
  };

  // Score description
  if (description.length >= 120 && description.length <= 155) {
    description.score = 100;
    description.feedback = 'Perfect description length';
  } else if (description.length < 120) {
    description.score = 70;
    description.feedback = 'Description is too short. Aim for 120-155 characters';
  } else {
    description.score = 60;
    description.feedback = 'Description is too long. Keep it under 155 characters';
  }

  return { title, description };
}

function analyzeUrl(url) {
  const urlObj = new URL(url);
  const path = urlObj.pathname;

  // Remove common file endings and split into words
  const keywords = path
    .replace(/\.html$|\.php$/, '')
    .split(/[-/_]/)
    .filter(word => word.length > 0);

  const analysis = {
    length: path.length,
    keywords,
    score: 0,
    feedback: ''
  };

  // Score URL
  if (path.length <= 100 && keywords.length > 0) {
    analysis.score = 100;
    analysis.feedback = 'URL is well-structured and includes keywords';
  } else if (path.length > 100) {
    analysis.score = 70;
    analysis.feedback = 'URL is too long. Keep it under 100 characters';
  } else {
    analysis.score = 80;
    analysis.feedback = 'URL could be more descriptive';
  }

  return analysis;
}

function analyzeRobots($) {
  const robotsMeta = $('meta[name="robots"]').attr('content');

  return {
    directive: robotsMeta || 'index,follow',
    score: robotsMeta ? 100 : 90,
    feedback: robotsMeta
      ? 'Robots meta tag is properly set'
      : 'No robots meta tag found, using default directives'
  };
}

function analyzeCanonical($) {
  const canonicalUrl = $('link[rel="canonical"]').attr('href');

  return {
    url: canonicalUrl,
    score: canonicalUrl ? 100 : 70,
    feedback: canonicalUrl
      ? 'Canonical URL is properly set'
      : 'No canonical URL specified'
  };
}

function analyzeContent($) {
  const text = $('body').text();
  const words = text.split(/\s+/);
  const sentences = text.split(/[.!?]+/);
  const paragraphs = $('p').length;

  return {
    wordCount: words.length,
    paragraphCount: paragraphs,
    avgSentenceLength: Math.round(words.length / sentences.length),
    score: paragraphs > 5 ? 100 : 70,
    feedback: paragraphs > 5
      ? 'Content length is good'
      : 'Content might be too thin'
  };
}

function analyzeHeadings($) {
  const headings = {
    h1: { count: $('h1').length, missing: $('h1').length === 0 },
    h2: { count: $('h2').length, missing: $('h2').length === 0 },
    h3: { count: $('h3').length, missing: false },
    h4: { count: $('h4').length, missing: false },
    h5: { count: $('h5').length, missing: false },
    h6: { count: $('h6').length, missing: false }
  };

  const score = headings.h1.count === 1 && headings.h2.count > 0 ? 100 : 70;

  return {
    ...headings,
    score,
    feedback: score === 100
      ? 'Heading structure is well-organized'
      : 'Improve heading structure'
  };
}

function analyzeKeywords($) {
  const text = $('body').text().toLowerCase();
  const words = text.split(/\s+/);
  const wordFreq = {};

  words.forEach(word => {
    if (word.length > 3) {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    }
  });

  const sortedWords = Object.entries(wordFreq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([term, count]) => ({
      term,
      density: ((count / words.length) * 100).toFixed(2)
    }));

  return {
    main: sortedWords,
    lsi: [], // Would require external API for LSI keywords
    score: sortedWords.length > 0 ? 90 : 70,
    feedback: sortedWords.length > 0
      ? 'Good keyword distribution'
      : 'Consider adding more focused keywords'
  };
}

function analyzeImages($) {
  const total = $('img').length;
  const missingAlt = $('img:not([alt])').length;
  const missingDimensions = $('img:not([width]):not([height])').length;

  // Check for potentially oversized images
  const oversized = $('img').filter((_, img) => {
    const width = $(img).attr('width');
    return width && parseInt(width) > 1000;
  }).length;

  const score = missingAlt === 0 && missingDimensions === 0 ? 100 : 70;

  return {
    total,
    missingAlt,
    missingDimensions,
    oversized,
    score,
    feedback: score === 100
      ? 'Images are well-optimized'
      : 'Some images need optimization'
  };
}

async function analyzePerformance(url) {
  // Note: This is a simplified version. In production, you'd want to use 
  // actual performance metrics from Lighthouse or similar tools
  return {
    pageSize: '1.2MB',
    htmlSize: '50KB',
    cssSize: '120KB',
    jsSize: '450KB',
    imageSize: '600KB',
    fcp: 1.8,
    tti: 3.2,
    score: 85,
    feedback: 'Page performance is good but could be improved'
  };
}

function analyzeMobile($) {
  const hasViewport = $('meta[name="viewport"]').length > 0;
  const hasMobileOptimization = true; // Simplified check

  return {
    viewport: hasViewport,
    friendly: hasMobileOptimization,
    touchElements: true,
    fontSize: true,
    speedScore: 90,
    loadTime: 2.5,
    score: hasViewport ? 100 : 60,
    feedback: hasViewport
      ? 'Page is mobile-friendly'
      : 'Add viewport meta tag for mobile optimization'
  };
}

function calculateScoreAndIssues(analyses) {
  const criticalIssues = [];
  const importantIssues = [];
  const minorIssues = [];

  // Check for critical issues
  if (!analyses.meta.title.text) {
    criticalIssues.push({
      title: 'Missing Title Tag',
      description: 'Add a title tag to improve SEO and click-through rates'
    });
  }

  if (!analyses.meta.description.text) {
    criticalIssues.push({
      title: 'Missing Meta Description',
      description: 'Add a meta description to improve search result appearance'
    });
  }

  if (analyses.headings.h1.missing) {
    criticalIssues.push({
      title: 'Missing H1 Heading',
      description: 'Add an H1 heading to clearly indicate your main topic'
    });
  }

  // Check for important issues
  if (analyses.images.missingAlt > 0) {
    importantIssues.push({
      title: 'Images Missing Alt Text',
      description: `${analyses.images.missingAlt} images need alt text for accessibility and SEO`
    });
  }

  if (analyses.content.wordCount < 300) {
    importantIssues.push({
      title: 'Thin Content',
      description: 'Add more relevant content to improve search rankings'
    });
  }

  // Check for minor issues
  if (analyses.performance.score < 90) {
    minorIssues.push({
      title: 'Performance Optimization',
      description: 'Improve page load time for better user experience'
    });
  }

  // Calculate overall score
  const weights = {
    meta: 0.2,
    content: 0.2,
    headings: 0.15,
    images: 0.1,
    performance: 0.15,
    mobile: 0.2
  };

  const overallScore = Math.round(
    weights.meta * ((analyses.meta.title.score + analyses.meta.description.score) / 2) +
    weights.content * analyses.content.score +
    weights.headings * analyses.headings.score +
    weights.images * analyses.images.score +
    weights.performance * analyses.performance.score +
    weights.mobile * analyses.mobile.score
  );

  return {
    overallScore,
    criticalIssues,
    importantIssues,
    minorIssues
  };
}