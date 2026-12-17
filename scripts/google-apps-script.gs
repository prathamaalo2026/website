/**
 * Google Apps Script — paste into Extensions → Apps Script inside a Google Sheet
 * owned by prathamaalo2026@gmail.com, then Deploy → New deployment → Web app.
 *
 * Tabs created automatically:
 *   - Membership  (from /join and /bn/join)
 *   - PlaceLeads  (from /find-a-place and /bn/find-a-place)
 *
 * Optional security: in Project Settings → Script Properties, add WEBHOOK_SECRET
 * matching GOOGLE_SHEET_WEBHOOK_SECRET in the site's environment variables.
 */

function doPost(e) {
  try {
    var payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var props = PropertiesService.getScriptProperties();
    var expectedSecret = props.getProperty('WEBHOOK_SECRET');
    if (expectedSecret && payload.secret !== expectedSecret) {
      return jsonOut({ ok: false, error: 'unauthorized' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var form = payload.form === 'place' ? 'place' : payload.form === 'membership' ? 'membership' : null;
    if (!form) {
      return jsonOut({ ok: false, error: 'invalid_form' });
    }

    var now = new Date().toISOString();
    var lang = payload.lang === 'bn' ? 'bn' : 'en';

    if (form === 'membership') {
      var mSheet = getOrCreateSheet(ss, 'Membership', [
        'Timestamp (UTC)',
        'Language',
        'Name',
        'Contact',
        'City',
        'Languages',
        'Hours / week',
        'What they would like to do',
      ]);
      mSheet.appendRow([
        now,
        lang,
        String(payload.name || ''),
        String(payload.contact || ''),
        String(payload.city || ''),
        String(payload.languages || ''),
        String(payload.hours || ''),
        String(payload.role || ''),
      ]);
    } else {
      var pSheet = getOrCreateSheet(ss, 'PlaceLeads', [
        'Timestamp (UTC)',
        'Language',
        'District / Block / Village',
        'What the place is',
        'Owner (if known)',
        'Relation to place',
        'Contact',
        'Notes',
      ]);
      pSheet.appendRow([
        now,
        lang,
        String(payload.location || ''),
        String(payload.placeType || ''),
        String(payload.owner || ''),
        String(payload.relation || ''),
        String(payload.contact || ''),
        String(payload.notes || ''),
      ]);
    }

    return jsonOut({ ok: true });
  } catch (err) {
    return jsonOut({ ok: false, error: 'server_error' });
  }
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
