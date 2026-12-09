const { v4: uuidv4 } = require("uuid");
const { readJson, writeJson } = require("../data/store");

const ADS_FILE = "advertising.json";

function getAds(req, res) {
  const ads = readJson(ADS_FILE, []);
  res.json(ads);
}

const addAds = (req, res) => {
  const body = req.body || {};
  const aTitle = String(body.aTitle || "").trim();
  const aDesc = String(body.aDesc || "").trim();

  if (!aTitle || !aDesc) {
    return res
      .status(400)
      .json({ message: "Tytuł oraz opis ogłoszenia są wymagane." });
  }

  const ads = readJson(ADS_FILE, []);
  const newAd = {
    id: body.id && !ads.some((a) => a.id === body.id) ? body.id : uuidv4(),
    aTitle,
    aDesc,
    aNote: String(body.aNote || "").trim(),
    aImg: String(body.aImg || "").trim(),
  };

  ads.unshift(newAd);
  writeJson(ADS_FILE, ads);

  return res.status(201).json(newAd);
};

const updateAds = (req, res) => {
  const id = req.params.id;
  const body = req.body || {};
  const ads = readJson(ADS_FILE, []);
  const index = ads.findIndex((el) => el.id === id);

  if (index === -1) {
    return res
      .status(404)
      .json({ message: `Ogłoszenie o ID ${id} nie zostało znalezione.` });
  }

  const updated = {
    ...ads[index],
    aTitle:
      body.aTitle !== undefined
        ? String(body.aTitle).trim()
        : ads[index].aTitle,
    aDesc:
      body.aDesc !== undefined ? String(body.aDesc).trim() : ads[index].aDesc,
    aNote:
      body.aNote !== undefined ? String(body.aNote).trim() : ads[index].aNote,
    aImg:
      body.aImg !== undefined ? String(body.aImg).trim() : ads[index].aImg,
  };

  ads[index] = updated;
  writeJson(ADS_FILE, ads);

  return res.status(200).json(updated);
};

const removeAds = (req, res) => {
  const id = req.params.id;
  const ads = readJson(ADS_FILE, []);
  const index = ads.findIndex((el) => el.id === id);

  if (index === -1) {
    return res
      .status(404)
      .json({ message: `Ogłoszenie o ID ${id} nie zostało znalezione.` });
  }

  ads.splice(index, 1);
  writeJson(ADS_FILE, ads);

  return res
    .status(200)
    .json({ id, message: `Ogłoszenie zostało usunięte.` });
};

module.exports = {
  getAds,
  addAds,
  updateAds,
  removeAds,
};
