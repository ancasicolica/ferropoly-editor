import {DateTime} from 'luxon';
import isNumber from 'lodash/isNumber';
import find from 'lodash/find';
import toUpper from 'lodash/toUpper';
import capitalize from 'lodash/capitalize';
import mapData from '../../../common/lib/maps.json';
import gameplayPresets from '../../../common/lib/gameplayPresets';

/**
 * Creates a Luxon DateTime instance from the given value.
 *
 * @param {DateTime|Date|string} value - The value to create DateTime instance from.
 *
 * @return {DateTime} - The Luxon DateTime instance created from the value.
 */
function createLuxonDate(value) {
  if (value instanceof DateTime) {
    return value;
  }
  if (value instanceof Date) {
    return DateTime.fromJSDate(value);
  }
  return DateTime.fromISO(value);
}

/**
 * Formatter for the Game Date (when we play):
 *
 * Sonntag, 11. April 2021
 *
 * @param value
 * @returns {string}
 */
function formatGameDate(value) {
  if (!value) {
    return '';
  }
  value = createLuxonDate(value);
  return value.setLocale('de').toLocaleString(DateTime.DATE_HUGE);
}


/**
 * Formatter for a date
 *
 * 	19. Nov. 2026
 *
 * @param value
 * @returns {string}
 */
function formatDateOnly(value) {
  if (!value) {
    return '';
  }
  value = createLuxonDate(value);
  return value.setLocale('de').toLocaleString(DateTime.DATE_MED);
}


/**
 * Formatter for the Game start and end time:
 *
 * 8:00
 *
 * @param value
 * @returns {string}
 */
function formatGameTime(value) {
  if (!value) {
    return '';
  }
  value = createLuxonDate(value);
  return DateTime.fromISO(value).toLocaleString(DateTime.TIME_24_SIMPLE);
}

/**
 * Formatter for time only:
 *
 * 8:00:00
 *
 * @param value
 * @returns {string}
 */
function formatTime(value) {
  if (!value) {
    return '';
  }
  value = createLuxonDate(value);
  return DateTime.fromISO(value).toLocaleString(DateTime.TIME_24_WITH_SECONDS);
}

/**
 * Formatter for the Date and time when the price list was created:
 *
 * 10. Apr. 2021, 10:09
 *
 * @param value
 * @returns {string}
 */
function formatDateTime(value) {
  if (!value) {
    return '';
  }
  value = createLuxonDate(value);
  return DateTime.fromISO(value).setLocale('de').toLocaleString(DateTime.DATETIME_MED);
}

/**
 * Formats a timestamp to "4 seconds ago"
 * @param timestamp
 * @returns {*}
 */
function formatTimestampAsAgo(timestamp) {
  const value = createLuxonDate(timestamp);
  return value.setLocale('de').toRelative();
}


/**
 * Formats the price with the 1'000 format
 * @param val
 * @returns {string|*}
 */
function formatPrice(val) {
  if (isNumber(val)) {
    return val.toLocaleString('de-CH');
  }
  return val;
}


/**
 * Formatter for "how can a property be accessed?"
 * @param val
 * @returns {string}
 */
function formatAccessibility(val) {
  switch (val) {
    case 'train':
      return 'Bahn';

    case 'bus':
      return 'Bus';

    case 'boat':
      return 'Schiff';

    case 'cablecar':
      return 'Seilbahn / Standseilbahn';

    default:
      return 'Andere (Tram, U-Bahn,...)';
  }
}

/**
 * Formats the price range of a property
 * @param val
 * @returns {string}
 */
function formatPriceRange(val) {
  switch (val) {
    case -1:
      return 'unbenutzt';

    case 0:
      return 'sehr billig';

    case 1:
      return 'billig';

    case 2:
      return 'unteres Mittelfeld';

    case 3:
      return 'oberes Mittelfeld';

    case 4:
      return 'teuer';

    case 5:
      return 'sehr teuer';

    default:
      return '?';
  }
}

/**
 * Formats the map name
 * @param map
 * @returns {string|*}
 */
function formatMap(map) {
  let m = find(mapData.maps, {map: map});
  if (!m) {
    return toUpper(map);
  }
  return (m.name);
}


/**
 * True is Ja, false is Nein
 * @param b
 * @returns {string}
 */
function booleanYesNo(b) {
  if (b) {
    return 'Ja';
  }
  return 'Nein';
}

/**
 * Formats a position, which must be an object with lat/lng/accuracy
 * @param position
 */
function formatPosition(position) {
  if (!position || !position.lat || !position.lng) {
    return '';
  }
  let retVal = `${position.lat.toFixed(5)}°N, ${position.lng.toFixed(5)}°E`;
  if (position.accuracy) {
    retVal += ` ±${position.accuracy}m`
  }
  return retVal;
}

/**
 * Returns the status of the building process
 * @param bs
 * @returns {string}
 */
function buildingStatus(bs) {
  switch (bs) {
    case 0:
      return 'unbebaut';

    case 1:
      return '1 Haus';

    case 2:
      return '2 Häuser';

    case 3:
      return '3 Häuser';

    case 4:
      return '4 Häuser';

    case 5:
      return 'Hotel';

    default:
      return '?';
  }
}

/**
 * Returns the difficulty level of a pricelist
 * @param level
 * @param startWithCapitalLetter
 * @return {string}
 */
function formatDifficulty(level, startWithCapitalLetter = false) {
  let result = 'unbekannt';
  switch (level) {
    case gameplayPresets.EASY:
      result = 'einfach';
      break;

    case gameplayPresets.CLASSIC:
      result = 'anspruchsvoll';
      break;

    case gameplayPresets.MODERATE:
      result = 'mittel';
      break;

    case gameplayPresets.EXPERT:
      result = 'experte';
      break;
  }
  if (startWithCapitalLetter) {
    return capitalize(result);
  }
  return result;
}

export {
  formatMap,
  formatTime,
  formatGameTime,
  formatGameDate,
  formatDateOnly,
  formatDateTime,
  formatPrice,
  formatAccessibility,
  formatPriceRange,
  booleanYesNo,
  buildingStatus,
  formatTimestampAsAgo,
  formatPosition,
  createLuxonDate,
  formatDifficulty
};
