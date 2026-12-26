/**
 * The Model for the pic Bucket, a minimized model. There are no unit tests as this
 * model is only used in one specific single place.
 * Christian Kuster, CH-8342 Wernetshausen, christian@kusti.ch
 * Created: 06.03.23
 **/
const mongoose        = require('mongoose');
const logger          = require('../lib/logger').getLogger('picBucketModel');
const picExifPositionSchema = new mongoose.Schema({
  lat: Number,
  lng: Number
}, {_id: false});
const picExifSchema = new mongoose.Schema({
  captureDate: Date,
  position:    picExifPositionSchema
}, {_id: false});
/**
 * The mongoose schema for a picture
 */
const picBucketSchema = mongoose.Schema({
  _id:              String,
  gameId:           {
    type:     String,
    required: true
  },
  teamId:           String, // Set only if relevant, otherwise undefined
  filename:         String,
  message:          String, // This is a message for the picture
  url:              String, // The public URL
  thumbnail:        String, // URL to the thumbnail
  contentType:      String,
  user:             String,
  propertyId:       String, // Property ID of an associated property (if any)
  challengeId:      String, // Challenge ID (if any)
  position:         {
    lat:      Number,
    lng:      Number,
    accuracy: Number
  },
  location:         Object,  // Object retrieved by google geocode API
  uploaded:         {type: Boolean, default: false},
  timestamp:        {type: Date, default: Date.now},
  lastModifiedDate: Date,
  exif:             {type: picExifSchema, default: undefined, select: false},
  hidden:           {type: Boolean, default: false}
});


const Model = mongoose.model('PicBucket', picBucketSchema);

/**
 * Deletes the pic bucket data for a gameplay. Only the data in the DB, the pictures
 * in the google cloud are removed automatically by a cloud setting
 * @param gameId
 * @returns {Promise<*>}
 */
async function deletePicBucket(gameId) {
  if (!gameId) {
    logger.info('deletePicBucket: No gameId supplied, nothing to do.')
    return {};
  }
  logger.info(`${gameId}: Deleting Pic Bucket`);
  return await Model
    .deleteMany({gameId: gameId})
    .exec();
}


/**
 * Making the saving with callback again
 * @param pic
 * @returns {Promise<void>}
 */
async function save(pic) {
  await pic.save();
}


/**
 * Finds an entry by its id
 * @param id
 * @returns {Promise<void>}
 */
async function findPicById(id, options = {}) {
  const query = Model.findOne({_id: id});
  if (options.includeExif) {
    query.select('+exif');
  }
  return await query.exec();
}

/**
 * Finds an entry by its challenge
 * @param gameId
 * @param challengeId
 * @returns
 */
async function findPicByChallengeId(gameId, challengeId) {
  return await Model
    .find({gameId: gameId, challengeId: challengeId})
    .exec();
}

/**
 * Finds an entry by a filter
 * @param filter
 * @returns {Promise<void>}
 */
async function findPicsByFilter(filter, options = {}) {
  const query = Model.find(filter);
  if (options.includeExif) {
    query.select('+exif');
  }
  return await query.exec();
}

/**
 * Assigns a property to an entry
 * @param id
 * @param propertyId
 * @returns {Promise<void>}
 */
async function assignProperty(id, propertyId) {
  return await Model
    .findOneAndUpdate({_id: id}, {propertyId: propertyId})
    .exec();
}

/**
 * Updates the hidden status of a document in the database based on the provided ID.
 *
 * @param {string} id - The unique identifier of the document to update.
 * @param {boolean} hidden - The new hidden status to be set for the document.
 * @return {Promise<Object|null>} A promise that resolves to the updated document if successful, or null if no matching
 *   document is found.
 */
async function setHiddenStatus(id, hidden) {
  return await Model
    .findOneAndUpdate({_id: id}, {hidden: hidden})
    .exec();
}

module.exports = {
  Model,
  deletePicBucket,
  findPicById,
  findPicsByFilter,
  save,
  assignProperty,
  setHiddenStatus,
  findPicByChallengeId
}
