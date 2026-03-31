# Apple II Peek, Poke and Call List

Normalized from:

- https://www.vintagecomputer.net/browse_thread.cfm?id=790
- https://gswv.apple2.org.za/USA2WUG/FOUNDING.MEMBERS/HOME.PAGES/EDHEL/texts/pokes.html
- https://mirrors.apple2.org.za/ground.icaen.uiowa.edu/Collections/1WSW/MEGA.PEEKS.AND.POKES.html
- http://web.archive.org/web/20101216114131/http://home.swbell.net/rubywand/csa2pfaq.html#004

Conventions:

- `int16`: signed 16-bit interpretation of the address
- `uint16`: unsigned 16-bit address
- `hex`: 6502-style hexadecimal address
- `type`: `CALL`, `PEEK`, `POKE`, or mixed access when the thread used the same address for multiple operations

Caveats:

- The source thread mixes Apple II/II+, DOS 3.3, and some IIe-oriented material.
- Several entries are folklore-style notes rather than official ROM documentation.
- A few source lines appear inconsistent or mistyped; likely errors are preserved as notes instead of silently "fixing" them.

## Low RAM / BASIC Variables

| int16 | uint16 | hex | type | usage |
|---:|---:|---:|---|---|
| 33 | 33 | `$0021` | `PEEK/POKE` | Text window width; `POKE 33,33` compresses listing format. |
| 34 | 34 | `$0022` | `PEEK/POKE` | Text window top margin. |
| 35 | 35 | `$0023` | `PEEK/POKE` | Text window bottom margin. |
| 36 | 36 | `$0024` | `PEEK/POKE` | Cursor X; also used as a printer-tab hack in the list. |
| 37 | 37 | `$0025` | `PEEK` | Cursor Y. |
| 43 | 43 | `$002B` | `PEEK` | Boot slot times 16. |
| 44 | 44 | `$002C` | `PEEK` | End point of last `HLIN`, `VLIN`, or `PLOT`. |
| 48 | 48 | `$0030` | `PEEK` | Lo-res color value times 17. |
| 50 | 50 | `$0032` | `PEEK/POKE` | Text output format: inverse, flash, normal; some values hide or scramble output. |
| 51 | 51 | `$0033` | `PEEK/POKE` | Prompt character. |
| 74-77 | 74-77 | `$004A-$004D` | `PEEK` | Integer BASIC `LOMEM/HIMEM` pointers. |
| 82 | 82 | `$0052` | `POKE` | Cassette autorun flag. |
| 103-131 | 103-131 | `$0067-$0083` | `PEEK` | Applesoft program start, variables, arrays, strings, current line, DATA pointers, and last variable info. |
| 175-176 | 175-176 | `$00AF-$00B0` | `PEEK` | Applesoft end-of-program address. |
| 202-205 | 202-205 | `$00CA-$00CD` | `PEEK` | Integer BASIC program and variable-storage pointers. |
| 214 | 214 | `$00D6` | `PEEK/POKE` | Applesoft RUN flag / autorun behavior. |
| 216 | 216 | `$00D8` | `PEEK/POKE` | `ONERR` active flag. |
| 218-222 | 218-222 | `$00DA-$00DE` | `PEEK` | `ONERR` line and error code. |
| 224-234 | 224-234 | `$00E0-$00EA` | `PEEK` | Last HGR point, HGR color, HGR page, scale, shape-table address, and collision counter. |
| 241 | 241 | `$00F1` | `PEEK` | `256-SPEED`. |
| 243 | 243 | `$00F3` | `PEEK` | Flash mask. |
| 249 | 249 | `$00F9` | `PEEK` | Rotation value. |

## Vectors and Hooks

| int16 | uint16 | hex | type | usage |
|---:|---:|---:|---|---|
| 976-978 | 976-978 | `$03D0-$03D2` | `PEEK` | DOS re-entry vector / DOS location hint. |
| 1010-1012 | 1010-1012 | `$03F2-$03F4` | `PEEK/POKE` | RESET vector; common reboot and RUN hacks. |
| 1013-1015 | 1013-1015 | `$03F5-$03F7` | `PEEK/POKE` | Ampersand (`&`) vector. |
| 1016-1018 | 1016-1018 | `$03F8-$03FA` | `PEEK` | Control-Y vector. |
| 1912+slot | 1912+slot | `$0778+slot` | `POKE` | Apple parallel-card linefeed behavior. |
| 2049 | 2049 | `$0801` | `POKE` | First BASIC line; listed as a listing trick. |

## DOS 3.3 Area

| int16 | uint16 | hex | type | usage |
|---:|---:|---:|---|---|
| -25022 | 40514 | `$9E42` | `POKE` | Greeting program file-type tweak. |
| -24543 | 40993 | `$A021` | `POKE` | Allow some disk commands in direct mode. |
| -23217 | 42319 | `$A54F` | `POKE` | Disable `INIT`. |
| -23186 | 42350 | `$A56E` | `CALL` | Catalog disk. |
| -22768 | 42768 | `$A710` | `POKE` | Suppress DOS error messages. |
| -22396..-22157 | 43140-43379 | `$A884-$A973` | `PEEK` | DOS command table. |
| -22158..-21954 | 43378-43582 | `$A972-$AA3E` | `PEEK` | DOS error-message table. |
| -21929 | 43607 | `$AA57` | `PEEK` | `MAXFILES` value. |
| -21920..-21919 | 43616-43617 | `$AA60-$AA61` | `PEEK` | Last `BLOAD` length. The thread appears to mistype one address as `46617`. |
| -21912 | 43624 | `$AA68` | `PEEK/POKE` | Drive number / drive select. |
| -21910 | 43626 | `$AA6A` | `PEEK` | Slot number. |
| -21902..-21901 | 43634-43635 | `$AA72-$AA73` | `PEEK` | Last `BLOAD` starting address. |
| -21839 | 43697 | `$AAB1` | `PEEK` | Default `MAXFILES` value. |
| -21838 | 43698 | `$AAB2` | `PEEK` | DOS command character. |
| -21834 | 43702 | `$AAB6` | `PEEK` | BASIC flag: Integer / FP ROM / FP RAM. |
| -21503 | 44033 | `$AC01` | `PEEK` | Catalog track number. |
| -21031 | 44505 | `$ADD9` | `POKE` | Reveal deleted files in catalog. |
| -21023 | 44513 | `$ADE1` | `POKE` | Show only locked files in catalog. |
| -20969 | 44567 | `$AE17` | `PEEK` | Filename-length formatting value used by catalog. |
| -20958..-20940 | 44578-44596 | `$AE22-$AE34` | `POKE` | Catalog carriage-return and full-screen pause suppression hacks. |
| -20937 | 44599 | `$AE37` | `POKE` | Stop catalog at each file and wait for keypress. |
| -20931 | 44605 | `$AE3D` | `POKE` | Number of files shown before catalog pause. |
| -20925 | 44611 | `$AE43` | `PEEK` | Number of digits used for sector and volume formatting. |
| -19545..-19538 | 45991-45998 | `$B3A7-$B3AE` | `PEEK` | File-type code table. |
| -19537..-19526 | 45999-46010 | `$B3AF-$B3BA` | `PEEK` | Disk volume heading. |
| -19519 | 46017 | `$B3C1` | `PEEK` | Disk volume number. |
| -19472 | 46064 | `$B3F0` | `PEEK` | Sectors per track: 13 for DOS 3.2, 16 for DOS 3.3. |

## ROM Softswitches and I/O

| int16 | uint16 | hex | type | usage |
|---:|---:|---:|---|---|
| -16429 | 49107 | `$BFD3` | `POKE` | Prevent language-card load during reboot. |
| -16384 | 49152 | `$C000` | `PEEK` | Read keyboard latch. |
| -16368 | 49168 | `$C010` | `SOFTSWITCH` | Clear keyboard strobe on access. |
| -16336 | 49200 | `$C030` | `SOFTSWITCH` | Speaker click / toggle on access. |
| -16304 | 49232 | `$C050` | `SOFTSWITCH` | Graphics on softswitch. |
| -16303 | 49233 | `$C051` | `SOFTSWITCH` | Text on softswitch. |
| -16302 | 49234 | `$C052` | `SOFTSWITCH` | Full graphics softswitch. |
| -16301 | 49235 | `$C053` | `SOFTSWITCH` | Mixed text/graphics softswitch. |
| -16300 | 49236 | `$C054` | `SOFTSWITCH` | Page 1 softswitch. |
| -16299 | 49237 | `$C055` | `SOFTSWITCH` | Page 2 softswitch. |
| -16298 | 49238 | `$C056` | `SOFTSWITCH` | Lo-res softswitch. |
| -16297 | 49239 | `$C057` | `SOFTSWITCH` | Hi-res softswitch. |
| -16288 | 49248 | `$C060` | `PEEK` | Cassette input. |
| -16286..-16281 | 49250-49255 | `$C062-$C067` | `PEEK` | Paddle buttons and analog paddles. |
| -16128..-14592 | 49408-50944 | `$C100-$C700` | `PEEK` | Slot ROM / slot I/O space reads. |

## Common CALL Entry Points

| int16 | uint16 | hex | type | usage |
|---:|---:|---:|---|---|
| -1370 | 64166 | `$FAA6` | `CALL` | Cold start / boot. |
| -1290 | 64246 | `$FAF6` | `CALL` | Undocumented in the thread. |
| -1169 | 64367 | `$FB6F` | `CALL` | Reset-vector helper noted in the thread. |
| -637 | 64899 | `$FD83` | `PEEK` | Crude machine-ID byte used by the list. |
| -468 | 65068 | `$FE2C` | `CALL` | Memory move helper after setup in low RAM. |
| -415 | 65121 | `$FE61` | `CALL` | Disassemble 20 instructions. |
| -384 | 65152 | `$FE80` | `CALL` | Inverse video. |
| -380 | 65156 | `$FE84` | `CALL` | Normal video. |
| -167 | 65369 | `$FF59` | `CALL` | Enter monitor and reset. |
| -155 | 65381 | `$FF65` | `CALL` | Enter monitor and ring bell. |
| -151 | 65385 | `$FF69` | `CALL` | Enter monitor normally. |
| -144 | 65392 | `$FF70` | `CALL` | Scan input buffer. |

## Notes

- ROM `CALL` targets above `$8000` are often shown in Applesoft as negative decimal numbers, for example `CALL -151` for `$FF69`.
- Addresses in the `$C0xx` range are softswitches or I/O locations, not ROM `CALL` targets. When the source list does not clearly distinguish read-only vs write-only vs mixed behavior, this reference labels them `SOFTSWITCH`.
- The DOS 3.3 entries in the `$9xxx-$Bxxx` range depend on DOS 3.3 being present at the expected location.
- The machine-ID byte at `$FD83` is a heuristic from the source list, not a universal detection method.
