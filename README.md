# Chinese lunar festival dates, 2026–2035

Sixty all-day observances in JSON and RFC 5545 iCalendar format. Coverage includes Spring Festival, Lantern Festival, Dragon Boat, Qixi, Mid-Autumn and Double Ninth. Dates use the Chinese lunisolar calendar for China standard time. These observances have a fixed lunar month and day. Legal public holidays, days off and make-up working days follow separate official schedules.

Import `festivals.ics` into a calendar app or paste the [public ICS feed](https://raw.githubusercontent.com/dongzhenzhen123/chinese-festival-dates/main/festivals.ics) into the client's “subscribe from URL” field. Calendar clients choose their own refresh interval. Each event has a stable UID and an exclusive next-day end date.

Find the next observance offline with Node.js 18.3 or later. Run `node next.mjs` for the current moment. To check one festival for a particular instant, run:

```sh
node next.mjs --festival spring-festival --at 2027-02-05T15:59:59Z
node --test next.test.mjs
```

The example returns one second until Spring Festival on February 6 in China. During that civil day the result is `ongoing` with zero seconds remaining until the start. An explicit timestamp needs a UTC offset. A result of `null` means the dataset contains no later matching observance. [Compare the 2027 date and countdown online](https://chinesefestivalcalendar.com/resources/practical-guides/chinese-new-year-2027-date-and-china-time-countdown.html).

To extract just the six dates for 2030 as tab-separated text, run the following from the checkout with Node.js.

```sh
node -e "const rows=require('./festivals.json'); for(const row of rows.filter(x=>x.lunar_year===2030)) console.log([row.date,row.name].join('\t'))"
```

```sh
node build.mjs
node build.mjs --check
```

The build uses fixed regular-month start dates in month-starts.json and UTC date arithmetic, with no calendar-library dependency. The month starts were independently calculated with lunar-python 1.4.9 and compared with .NET ChineseLunisolarCalendar. All sixty resulting festival dates agree with the independent .NET calendar. All eighteen events in 2027–2029 also match the Hong Kong Observatory annual conversion tables. The reference table excludes leap months. Some ICU versions disagree on the first lunar month in 2027 and 2030. Compare dates with the [Hong Kong Observatory conversion tables](https://www.hko.gov.hk/en/gts/time/conversion.htm). For an interactive lookup, use the [Chinese Festival Calendar date converter](https://chinesefestivalcalendar.com/tools/lunar-date-converter). Original code and generated data are MIT licensed.
