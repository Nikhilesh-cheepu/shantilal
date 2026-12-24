/**
 * Google Ads script — paste into Google Ads → Tools → Bulk actions → Scripts, schedule "Hourly".
 * Sends the last 30 days (including today) to the staff Website dashboard.
 * SECRET must equal the ADS_SYNC_SECRET environment variable on Vercel; never commit the real value.
 */
var ENDPOINT = "https://shantilalhospital.in/api/ads/sync";
var SECRET = "PASTE_ADS_SYNC_SECRET_HERE";

function main() {
  var tz = AdsApp.currentAccount().getTimeZone();
  var now = new Date();
  var to = Utilities.formatDate(now, tz, "yyyy-MM-dd");
  var from = Utilities.formatDate(new Date(now.getTime() - 29 * 864e5), tz, "yyyy-MM-dd");
  var during = "segments.date BETWEEN '" + from + "' AND '" + to + "'";

  var campaigns = [];
  var rows = AdsApp.search(
    "SELECT segments.date, campaign.id, campaign.name, metrics.impressions, metrics.clicks, " +
      "metrics.cost_micros, metrics.conversions FROM campaign WHERE " + during,
  );
  while (rows.hasNext()) {
    var r = rows.next();
    campaigns.push({
      day: r.segments.date,
      campaignId: String(r.campaign.id),
      campaignName: r.campaign.name,
      impressions: Number(r.metrics.impressions || 0),
      clicks: Number(r.metrics.clicks || 0),
      costMicros: Number(r.metrics.costMicros || 0),
      conversions: Number(r.metrics.conversions || 0),
    });
  }

  var conversions = [];
  var convRows = AdsApp.search(
    "SELECT segments.date, campaign.id, segments.conversion_action_name, segments.conversion_action_category, " +
      "metrics.all_conversions FROM campaign WHERE " + during,
  );
  while (convRows.hasNext()) {
    var c = convRows.next();
    var value = Number(c.metrics.allConversions || 0);
    if (!value) continue;
    conversions.push({
      day: c.segments.date,
      campaignId: String(c.campaign.id),
      action: c.segments.conversionActionName,
      category: c.segments.conversionActionCategory,
      allConversions: value,
    });
  }

  var res = UrlFetchApp.fetch(ENDPOINT, {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + SECRET },
    payload: JSON.stringify({ campaigns: campaigns, conversions: conversions }),
    muteHttpExceptions: true,
  });
  Logger.log("Dashboard sync: HTTP " + res.getResponseCode() + " " + res.getContentText());
}
