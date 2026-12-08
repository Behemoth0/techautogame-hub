const catalog = require('./news-images.json');
function photoKey(article) {
  const title = article.title || '';
  if (/playstation|ps5|dual.?sense/i.test(title)) return 'playstation';
  if (/roman|роман|carina|туманност.*кіля/i.test(title)) return 'roman';
  if (/lucid|gravity gt/i.test(title)) return 'lucid';
  if (/tesla|тесла|self.driving/i.test(title)) return 'tesla';
  if (/pumped hydro|energy storage|зберігання енергії|гідроакумул/i.test(title)) return 'energy';
  if (/bethesda|elder scrolls|skyrim|fallout/i.test(title)) return 'bethesda';
  return ({ tech: 'tech', auto: 'auto', 'auto-news': 'auto', 'auto-safety': 'auto', gaming: 'gaming', 'gaming-news': 'gaming', 'pc-hardware': 'tech', ai: 'ai', memes: 'memes' })[article.category] || 'tech';
}
function getArticleImage(article) {
  if (article.image && article.imageCredit && article.imageSource && article.imageLicense) return {
    image: article.image, imageCredit: article.imageCredit, imageSource: article.imageSource,
    imageLicense: article.imageLicense, imageLicenseUrl: article.imageLicenseUrl || article.imageSource,
    imageCaptionEn: article.imageCaptionEn || 'Illustrative image.', imageCaptionUk: article.imageCaptionUk || 'Ілюстративне зображення.',
    imageIllustrative: article.imageIllustrative !== false, imageFit: article.imageFit || 'cover',
  };
  const photo = catalog[photoKey(article)];
  return {
    image: photo.url, imageCredit: photo.credit, imageSource: photo.source,
    imageLicense: photo.license, imageLicenseUrl: photo.licenseUrl,
    imageCaptionEn: photo.captionEn, imageCaptionUk: photo.captionUk,
    imageIllustrative: photo.illustrative, imageFit: photo.fit,
  };
}
module.exports = { getArticleImage, photoKey };
