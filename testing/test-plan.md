# Test plan

One trip from start to finish, to test the whole app on a phone. The chapters follow each other, and the last checks of a chapter are for changing and deleting.

**You need**
- The app on a real Android phone, or on an iPhone, as a native build. A simulator or emulator cannot test everything, such as the camera and calling. The build steps are in the [README](../README.md).
- A test account that you can delete at the end.
- The files of the folder [files](files) on the phone, for example with a cable, Google Drive or AirDrop. The plan calls them `01` to `16`. They are samples, not real tickets.

The dates are for a trip from 28 December 2026 to 6 January 2027. Use other dates when that trip is over.

## 1. Account

1. Create an account with the password `short`. The app explains what is missing.
2. Create it with a valid password. You are on Home.
3. Close the app and open it again. You are still signed in.
4. Sign out, and sign in with a wrong password. You see an error.
5. Use Forgot password with an email address that you can open. You get a code of 6 digits. A wrong code is refused, and with the right one you choose a new password.

## 2. Trips

1. Tap + and save an empty form. Every empty field explains what is missing.
2. Create **Japan**, 28 December 2026 to 6 January 2027.
3. Create **Marseille** in April 2028. On an iPhone, tap the month in the calendar to choose the month and year at once.
4. Create **New Delhi** in November 2026.
5. Home shows Active, Upcoming and Past, in that order.
6. Switch between Trips and Profile. Home is there right away.
7. Open Marseille, tap the pencil and change the destination. The trip and Home show the new name.
8. Tap Delete trip and then Cancel. The trip is still there. Confirm, and it is gone.

Do everything below in **Japan**.

## 3. Flights

1. Add a flight from Brussels to Tokyo, with a stop:

   | | First flight | After the stop in Doha |
   | --- | --- | --- |
   | Date and time | 28 December, 10:15 | 28 December, 20:40 |
   | Flight | Sample Air, SA 101 | Sample Air, SA 202 |
   | Terminal and seat | A, 14A | 1, 22C |
   | File | `01` | `02` |

2. Choose a time. On an iPhone, tap Done while the wheel is still turning. The form shows the time that was in the middle.
3. Open the flight. The PDF has a preview on an iPhone and an icon on Android. A tap opens it large.
4. Tap Show next flight, and go back. You are at the first flight again.
5. Add the traveler **Emma** with seats 14B and 22D, and files `03` and `04`. Switch between the two of you.
6. Add another Emma. The app asks for a last name.
7. Replace your first boarding pass with `05`, and change your seat to 2F.
8. Go back to the list of flights. It shows "1 stop · Doha" and "Pass".
9. Add a traveler **Liam** too, and remove him again. Your passes and those of Emma are still there.

## 4. Hotels

1. Add **Sample Hotel Tokyo**: 29 December 15:00 to 2 January 11:00, reservation HTL-48213, address Tokyo Station, phone +32 2 000 00 00, file `06`.
2. Add **Sample Inn Kyoto** and choose 1 January as check-in. The warning about the other hotel is there right away.
3. Change the check-in to 2 January 16:00, and choose 6 January 10:00 as check-out, with file `07`. The warning is gone.
4. Tap the address. Your maps app opens.
5. Tap the phone number. Your phone offers to call. Cancel, because the number is not real.
6. Tap the pencil of a hotel and choose a check-out before the check-in, or a date outside the trip. You see an error and cannot save.
7. Add another hotel and delete it. Cancel keeps it, and confirming removes it.

## 5. Transport and tickets

| Type | Name | Date and time | File |
| --- | --- | --- | --- |
| Transport | Sample Express, Tokyo to Kyoto | 2 January, 12:30 | `08` |
| Transport | Airport bus | 29 December, 14:10 | Take a photo of `16` on another screen |
| Museum | Art Museum | 30 December, 14:00 | `10` |
| Event | New Year Concert | 3 January, 19:00 | `11` |
| Other | Restaurant | 31 December, 20:00 | `12` |

1. Fill in only From for the train. You cannot save it yet.
2. Add file `09` to the train with the name **Emma**, and switch between the two files.
3. Add another file with the name Emma. The app asks for a last name.
4. Open the concert large. You can scroll to page 2.
5. The trip shows 2 rides and 3 tickets.
6. Tap Change file on the restaurant, and choose Remove current file. Cancel keeps the file.
7. Tap Edit details on the museum, change the type to Transport and back. The ticket moves between the two groups.
8. Turn off the camera for TripPocket in the settings of the phone, and tap Take a photo. The app explains how to allow it.

## 6. Checklist

1. Tap Add suggestions. There are 6 items.
2. Add `passport`. The app says that it is on your list already.
3. Tick off an item. The bar moves along.
4. Swipe an item to the left and tap the bin. The item is gone.
5. Open the keyboard and add two items after each other. The keyboard stays open. Drag the list, and it closes.
6. Tap the pencil, change a name and delete an item. Cancel changes nothing, and Save changes does.

## 7. Notes

1. Add a note with a few lines. The list shows the same lines.
2. Change it and go back without saving. The app asks if you are sure. Keep editing keeps your text, and Discard changes brings the old text back.
3. Swipe back on a changed note. You stay on the screen.
4. Open a note and leave without a change. You see no question.

## 8. Documents

1. There are **12** files from your bookings, without doing anything.
2. Add **Travel insurance** with `13` and **City map** with `14`. The trip shows **14** documents.
3. Tap a photo and a PDF in the list. Both open large.
4. Try `15`. The app says that the file is bigger than 10 MB.
5. Tap the pencil of City map, change its name and delete it.

## 9. Timeline

1. It opens on today, when today is in the trip.
2. 2 January shows the check-out in Tokyo, the train and the check-in in Kyoto, in that order.
3. Add **Dinner with friends** on 4 January at 19:30. Move it to 5 January, and delete it.
4. Open a booking and go back, with the button and with a swipe. You are on the timeline again.
5. Scroll through the days. All stays in view, and a day without a dot is a free day.

## 10. Offline

1. Open Home with internet and wait a moment.
2. Turn on airplane mode, close the app and open it again.
3. Open a boarding pass, a hotel confirmation, a ticket and the timeline. Everything opens.
4. Try to edit a flight. You see "You’re offline" and your changes stay in the form.
5. Tick off an item on the checklist. A message appears at the bottom, and nothing on the screen moves.
6. Turn airplane mode off. The offline message disappears.

## 11. Profile

1. Change your name. Home shows the new one.
2. Change your password. A wrong current password is refused. Sign out, and sign in with the new one.
3. Open Help and tap a question. The answer opens. Tap Send us an email, and your mail app opens.
4. Open Privacy & security, tap Delete account and then Cancel. Nothing has changed.
5. Delete the **test account**. You cannot sign in with it anymore. In Supabase, the account and its folder in the bucket `documents` are gone.
