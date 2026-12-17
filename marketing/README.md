# Marketing files

Every file in this folder is linted for banned terms on every build
(`tests/banned-terms.test.ts`). Draft ads, emails and social posts here so they
get the same check as the site. Plain wording beats clever wording.

The only exception is the required disclaimer, pasted verbatim between a
"disclaimer" HTML comment and a "/disclaimer" HTML comment. See
waitlist-sales-open-email.md for the exact format. The lint checks that the text
between the markers is the exact disclaimer and nothing else.
