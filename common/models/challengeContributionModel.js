/**
 * This model stores all contributions for a challenge - not really all, just the texts
 * Christian Kuster, CH-8342 Wernetshausen, christian@kusti.ch
 * Created: 12.12.2026
 **/

const mongoose   = require('mongoose');
const {Schema}   = mongoose;
const {v4: uuid} = require('uuid');

const challengeContributionSchema = new Schema({
    _id:         {
      type:      String,
      required:  true,
      trim:      true,
      lowercase: true,
      match:     [/^[a-z0-9-]+$/, 'Die ID darf nur Kleinbuchstaben, Zahlen und Bindestriche enthalten.']
    },
    gameId:      {
      type:     String,
      required: true
    },
    teamId:      {
      type:     String,
      required: true
    },
    challengeId: {
      type:     String,
      required: true
    },
    text:        {
      type:     String,
      required: true
    }
  },
  {
    timestamps: true // Automatically creates createdAt and updatedAt
  });

const ChallengeContribution = mongoose.model('ChallengeContribution', challengeContributionSchema);

/**
 * Adds a contribution
 * @param gameId
 * @param challengeId
 * @param teamId
 * @param text
 */
async function addContribution(gameId, challengeId, teamId, text) {
  const challengeContribution       = new ChallengeContribution();
  if (!gameId || !challengeId || !teamId || !text) {
    throw new Error('All paremeters in challengeContributionModel.addContribution must be set!');
  }
  challengeContribution.gameId      = gameId;
  challengeContribution.teamId      = teamId;
  challengeContribution.challengeId = challengeId;
  challengeContribution.text        = text;
  challengeContribution._id         = uuid();
  return await challengeContribution.save();
}

/**
 * Gets contributions
 * @param gameId  mandatory
 * @param challengeId optional
 * @param teamId optional
 */
async function getContributions(gameId, challengeId = null, teamId = null) {
  if (!gameId) {
    throw new Error('gameId must be set');
  }

  const filter = {gameId};
  if (challengeId !== null) {
    filter.challengeId = challengeId;
  }
  if (teamId !== null) {
    filter.teamId = teamId;
  }
  return await ChallengeContribution.find(filter);
}

/**
 * Deletes all contributions of a game
 * @param gameId
 */
async function deleteAllContributions(gameId) {
  return await ChallengeContribution.deleteMany({gameId: gameId}).exec();
}

module.exports = {
  addContribution,
  getContributions,
  deleteAllContributions
};
