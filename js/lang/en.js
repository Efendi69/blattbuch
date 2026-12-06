// English texts
const plural = (n, one, many) => (n === 1 ? one : many);

export default {
  'nav.overview': 'Overview', 'nav.compare': 'Compare', 'nav.backup': 'Backup', 'nav.settings': 'Settings',
  'nav.instrument': 'Instrument',

  'inst.b-kl': 'B♭ clarinet', 'inst.es-kl': 'E♭ clarinet', 'inst.a-kl': 'A clarinet', 'inst.bkl': 'Bass clarinet',
  'inst.ss': 'Soprano sax', 'inst.as': 'Alto sax', 'inst.ts': 'Tenor sax', 'inst.bs': 'Baritone sax',
  'instShort.b-kl': 'B♭', 'instShort.es-kl': 'E♭', 'instShort.a-kl': 'A', 'instShort.bkl': 'BCl',
  'instShort.ss': 'SS', 'instShort.as': 'AS', 'instShort.ts': 'TS', 'instShort.bs': 'BS',

  'status.breakin': 'Breaking in', 'status.active': 'In use', 'status.concert': 'Concert reed', 'status.retired': 'Retired',
  q0: 'not yet', q1: 'poor', q2: 'fair', q3: 'good', q4: 'very good',
  wid0: 'too soft', wid1: 'a bit soft', wid2: 'just right', wid3: 'a bit hard', wid4: 'too hard',

  'btn.save': 'Save', 'btn.cancel': 'Cancel', 'btn.close': 'Close', 'btn.delete': 'Delete',
  'btn.edit': 'Edit', 'btn.undo': 'Undo',

  'reed.nr': 'No.', 'reed.mon': 'Month', 'reed.yr': 'Year', 'reed.brand': 'Brand', 'reed.type': 'Cut',
  'reed.strength': 'Strength', 'reed.note': 'Note (optional)', 'reed.strengthShort': 'strength {s}', 'reed.noType': 'no cut given',

  'ob.title': 'Welcome to Blattbuch',
  'ob.text': 'Which instruments do you play? You can change this later in Settings and add your own instruments.',
  'ob.go': 'Let’s go',
  'ob.hint': 'All data stays on this device. No account, no tracking.',

  'ov.best': 'Best reeds', 'ov.all': 'All reeds', 'ov.activeCount': p => `(${p.n} active)`,
  'ov.emptyText': 'No reeds yet. Add your first reed with number and box, e.g. <b>1/1026</b> for reed 1 from the box bought in October 2026.',
  'ov.firstReed': '+ Add first reed', 'ov.newReed': '+ New reed',
  'ov.rankLater': 'A reed shows up here once it has at least {n} ratings.',
  'ov.allRetired': 'All reeds are retired.', 'ov.retired': 'Retired ({n})',
  'ov.scoreHint': 'Score = average of the last {n} ratings (1 poor to 4 very good).',
  'ov.uses': p => `${p.n} ${plural(p.n, 'use', 'uses')}`,
  'ov.days': p => `for ${p.n} ${plural(p.n, 'day', 'days')}`,
  'ov.notPlayed': 'not played yet', 'ov.rate': 'Rate',

  'rate.title': 'Rate', 'rate.tone': 'Tone', 'rate.response': 'Response', 'rate.resistance': 'Resistance',
  'rate.resistanceHint': 'just right is best', 'rate.total': 'Total (automatic)',
  'rate.note': 'Note', 'rate.notePh': 'e.g. rehearsal, cold hall', 'rate.addNote': '+ Add note',
  'rate.saved': 'Saved: {id} with {v}',

  'detail.uses': 'uses', 'detail.days': 'days played', 'detail.first': 'first played',
  'detail.chart': 'History', 'detail.chartLater': 'The history appears after the second rating.',
  'detail.chartAria': 'History of the total rating', 'detail.legendSingle': 'single rating', 'detail.legendAvg': 'score (last 5)',
  'detail.status': 'Status', 'detail.rateNow': 'Rate now', 'detail.ratings': 'Ratings ({n})',
  'detail.noRatings': 'No ratings yet.', 'detail.delRating': 'Delete rating',
  'detail.ratingDeleted': 'Rating deleted', 'detail.delReed': 'Delete reed',
  'detail.delConfirm': 'Delete reed {id} for good?',
  'detail.delConfirmHint': 'All ratings will be lost. To retire a reed, set its status to “Retired” instead.',
  'detail.reedDeleted': 'Reed {id} deleted',

  'new.title': 'New reed', 'new.editTitle': 'Edit reed {id}', 'new.create': 'Add',
  'new.label': 'Label:', 'new.suffixAdded': 'letter added because the label is already taken',
  'new.invalid': 'Please enter number, month (1–12) and year (two digits).', 'new.created': 'Reed {id} added',

  'cmp.title': 'Compare cuts', 'cmp.groupBy': 'Group by',
  'cmp.level1': 'Brand', 'cmp.level2': '+ Cut', 'cmp.level3': '+ Strength',
  'cmp.empty': 'Once you have added and rated reeds with brand, cut and strength, you will see here which one works best for you on average.',
  'cmp.sort': 'Cut', 'cmp.reeds': 'Reeds', 'cmp.avg': 'Avg.', 'cmp.best': 'Best',
  'cmp.retired': '{n} ret.', 'cmp.rated': '{n} rated',
  'cmp.hint': 'Average of the scores of all rated reeds, retired ones included.',

  'bk.title': 'Backup',
  'bk.count': p => `<b>${p.reeds}</b> ${plural(p.reeds, 'reed', 'reeds')} and <b>${p.ratings}</b> ${plural(p.ratings, 'rating', 'ratings')} on this device.`,
  'bk.last': 'Last backup: {d}', 'bk.never': 'No backup yet.',
  'bk.why': 'Your data lives only on this device. If the app is deleted or you change phones, only a backup file helps. Save it e.g. in Files, in the cloud or email it to yourself.',
  'bk.share': 'Share backup …', 'bk.download': 'Download backup',
  'bk.saved': 'Backup created', 'bk.failed': 'Backup could not be shared.',
  'bk.importTitle': 'Restore backup',
  'bk.importHint': 'Reads backups of this app and of the previous version (Claude artifact). Reeds with the same internal id are overwritten, everything else is kept.',
  'bk.choose': 'Choose file …',
  'bk.found': 'Backup version {v} with {n} reeds found.',
  'bk.preview': '{added} new, {overwrite} will be overwritten.', 'bk.skipped': '{n} incomplete entries will be skipped.',
  'bk.apply': 'Restore', 'bk.imported': '{n} reeds restored',
  'bk.invalid': 'This file is not a valid Blattbuch backup.', 'bk.newer': 'This backup comes from a newer app version. Please update the app.',
  'bk.wipeTitle': 'Delete all data', 'bk.wipeHint': 'Deletes all reeds, ratings and custom instruments on this device.',
  'bk.wipe': 'Delete all data …', 'bk.wipeConfirm': 'Really delete everything? Without a backup file this cannot be undone.',
  'bk.wipeYes': 'Delete for good', 'bk.wiped': 'All data deleted',

  'set.lang': 'Language', 'set.instruments': 'Instruments',
  'set.instHint': 'Checked = visible in the overview. Each instrument has its own reeds and statistics.',
  'set.pack': p => `box of ${p.n}`, 'set.reedCount': p => `${p.n} ${plural(p.n, 'reed', 'reeds')}`,
  'set.up': 'Move up', 'set.down': 'Move down', 'set.add': '+ Custom instrument',
  'set.name': 'Name', 'set.namePh': 'e.g. basset horn', 'set.short': 'Short', 'set.packSize': 'Reeds per box',
  'set.builtinHint': 'Leave empty to use the default name.', 'set.nameMissing': 'Please enter a name.',
  'set.install': 'Install app', 'set.installBtn': 'Add to home screen',
  'set.about': 'About Blattbuch',
  'set.privacy': 'All data stays on this device only. No account, no tracking, nothing is sent to any server. Back up your data regularly under “Backup”.',

  'ban.update': 'A new version is ready.', 'ban.reload': 'Reload',
  'ban.memoryOnly': 'This browser does not allow permanent storage (e.g. private mode). Entries are lost when you close it.',
  'ban.iosInstall': 'Tip: install first via Share → Add to Home Screen, then add reeds. Safari and the installed app store data separately.',
  'ban.backup': 'No backup for more than {n} days.', 'ban.backupNever': 'You have not made a backup yet.', 'ban.backupBtn': 'Back up',

  'err.notFound': 'This reed does not exist (any more).',
};
