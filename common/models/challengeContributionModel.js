/**
 * This model stores all contributions for a challenge - not really all, just the texts
 * Christian Kuster, CH-8342 Wernetshausen, christian@kusti.ch
 * Created: 12.12.2026
 **/

const mongoose   = require('mongoose');
const {Schema}   = mongoose;
const {v4: uuid} = require('uuid');

const contributionSchema = new Schema({
  timestamp:   {
    type:     Date,
    default:  Date.now,
    required: true
  },
  text:        {
    type:     String,
    required: false,
    trim:     true
  },
  picBucketId: {
    type:     String,
    required: false,
    trim:     true
  }
}, {
  _id: true
});

const reviewSchema = new Schema({
  timestamp:    {
    type:     Date,
    default:  Date.now,
    required: true
  },
  accomplished: {
    type:     Boolean,
    default:  false,
    required: true
  },
  reward:       {
    type:    Number,
    default: 0
  },
  comment:        {
    type:     String,
    required: false,
    trim:     true
  },
});

const challengeContributionSchema = new Schema({
    _id:           {
      type:      String,
      required:  true,
      trim:      true,
      lowercase: true,
      match:     [/^[a-z0-9-]+$/, 'Die ID darf nur Kleinbuchstaben, Zahlen und Bindestriche enthalten.']
    },
    gameId:        {
      type:     String,
      required: true
    },
    teamId:        {
      type:     String,
      required: true
    },
    challengeId:   {
      type:     String,
      required: true
    },
    contributions: {
      type:    [contributionSchema],
      default: []
    },
    review:        {
      type:    reviewSchema,
      default: null
    },
    previouslyRejected: {
      type:    Boolean,
      default: false
    },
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
 * @param options
 */
async function addContribution(gameId, challengeId, teamId, options) {
  if (!gameId || !challengeId || !teamId) {
    throw new Error('All parameters in challengeContributionModel.addContribution must be set!');
  }

  let challengeContribution;
  let existingContribution = await ChallengeContribution.findOne({gameId, challengeId, teamId});
  if (existingContribution) {
    challengeContribution = existingContribution;
    if (challengeContribution.review?.accomplished === false) {
      challengeContribution.previouslyRejected = true;
      challengeContribution.review = null;
    }
  } else {
    challengeContribution             = new ChallengeContribution();
    challengeContribution.gameId      = gameId;
    challengeContribution.challengeId = challengeId;
    challengeContribution.teamId      = teamId;
    challengeContribution._id         = uuid();
  }

  challengeContribution.contributions.push(options);
  return await challengeContribution.save();
}

/**
 * Gets contributions
 * @param gameId  mandatory
 * @param challengeId optional; when omitted, contributions for all challenges are matched
 * @param teamId optional; can be used without challengeId to match all contributions for a team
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
 * Add a Review
 * @param gameId
 * @param challengeId
 * @param teamId
 * @param review
 */
async function addReview(gameId, challengeId, teamId, review) {
  const entry = {_id: new mongoose.Types.ObjectId(), timestamp: new Date(), ...review};
  return await ChallengeContribution.findOneAndUpdate(
    {gameId, challengeId, teamId, 'contributions.0': {$exists: true}, $or: [{review: null}, {'review.accomplished': false}]},
    {$set: {review: entry, previouslyRejected: false, updatedAt: new Date()}},
    {returnDocument: 'after'}
  ).exec();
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
  addReview,
  getContributions,
  deleteAllContributions
};
