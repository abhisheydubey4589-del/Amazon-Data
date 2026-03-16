
const axios = require('axios');
const cheerio = require('cheerio');

module.exports = async (req, res) => {
  const { q, domain = 'in' } = req.query;
  if (!q) return res.status(200).json({ success: false, message: "Search term required" });

  try {
    const url = `https://www.amazon.${domain}/s?k=${encodeURIComponent(q)}`;
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      },
      timeout: 8000
    });

    const $ = cheerio.load(data);
    const products = [];

    $('.s-result-item[data-component-type="s-search-result"]').each((i, el) => {
      const title = $(el).find('h2 span').text().trim();
      const price = $(el).find('.a-price-whole').first().text().trim();
      const rating = $(el).find('.a-icon-alt').first().text().trim();
      const link = "https://www.amazon." + domain + $(el).find('a.a-link-normal').attr('href');

      if (title && price) {
        products.push({ title, price, rating, link });
      }
    });

    res.status(200).json({
      success: true,
      total_results: products.length,
      data: products.slice(0, 10), // Sirf top 10 results taaki speed bani rahe
      provider: "Gemini API Factory"
    });

  } catch (error) {
    res.status(200).json({ success: false, message: "Amazon anti-bot triggered or timeout. Try again." });
  }
};
