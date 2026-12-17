# Chrome Web Store - Platarium Multi Pass

Перед подачею: `npm run package:store` і `npm run verify:store`. Короткий чеклист — `PUBLISH.md`. Жива картка: https://chromewebstore.google.com/detail/platarium-multi-pass/dohmlmallfencbdfcmnlibjlbggiaedk

Мова картки у формі: **English (United Kingdom)**. Поля нижче копіюються в форму як є. Обкладинки лежать у `images/` і вже підігнані під розміри магазину. JPEG без альфа-каналу. Store icon - прозора PNG, як у розширенні.

## Product details

| Поле форми | Значення |
| --- | --- |
| Title | Platarium Multi Pass |
| Summary | Platarium Multi Pass - Chrome Side Panel, full-page onboarding, local keys. |
| Category | Productivity |
| Language | English (United Kingdom) |
| Mature content | No |
| Global promo video | залишити порожнім |
| Official URL | None, поки сайт не підтверджено в Google Search Console |
| Homepage URL | https://platarium.com |
| Support URL | https://platarium.network |
| Visibility | Unlisted на час першої перевірки, потім Public |

Summary має 75 символів з ліміту 132. Title збігається з `name` у маніфесті.

## Description

Вставити весь блок нижче. Це 1 765 символів із 16 000.

```
Platarium Multi Pass is a Chrome wallet for the Platarium network. It stays in the side panel, next to the page you are using. Creating a wallet, or restoring one, opens in a full browser tab so the recovery phrase and PIN have enough room.

Why install it
Your keys are created on this computer and stay here. The recovery phrase is not uploaded to a Platarium server. You unlock the encrypted vault with a PIN, then see your PLP balance, copy your receive address, and send a transfer you sign locally. A Platarium site can ask the extension to connect; you confirm that request in the side panel before anything is signed.

What you will use it for
Open the side panel from the toolbar to check a balance without leaving the tab. Use the full-page setup once, when you write down the recovery phrase and choose a PIN. Come back to the side panel for day-to-day send and receive. If a page asks for a wallet, the extension shows the request and waits for your approval.

What stays on your computer
The seed and keys live in this browser profile, inside an encrypted vault in Chrome storage. Uninstalling the extension, or clearing extension data, without the recovery phrase means the wallet cannot be restored. Write the phrase down and keep it offline.

Network
This build uses the public Platarium testnet endpoint unless you point it at another node. Amounts you see are testnet funds.

Permissions, in plain words
Storage holds the encrypted vault. The side panel is the wallet window. Notifications can tell you that a request is waiting. A content script lets a site ask for a connection. It does not read your recovery phrase.

You are responsible for the recovery phrase. Anyone who has it can move the funds. This listing is not an offer of investment.
```

## Graphic assets

| Поле форми | Файл | Розмір |
| --- | --- | --- |
| Store icon | `images/store-icon-128.png` | 128×128, той самий файл, що `dist/assets/icon-128.png` |
| Screenshot 1 | `images/screenshot-1-balance-1280x800.jpg` | 1280×800, JPEG |
| Screenshot 2 | `images/screenshot-2-send-1280x800.jpg` | 1280×800, JPEG |
| Screenshot 3 | `images/screenshot-3-receive-1280x800.jpg` | 1280×800, JPEG |
| Screenshot 4 | `images/screenshot-4-deals-1280x800.jpg` | 1280×800, JPEG |
| Screenshot 5 | `images/screenshot-5-unlock-1280x800.jpg` | 1280×800, JPEG |
| Small promo tile | `images/small-promo-440x280.jpg` | 440×280, JPEG |
| Marquee promo tile | `images/marquee-1400x560.jpg` | 1400×560, JPEG |

Store icon - це та сама блакитна скринька, що й іконка розширення. Файл скопійований з `dist/assets/icon-128.png`, байт у байт.

Скріншоти - це кадри живого side panel, зібрані в JPEG 1280×800 без альфа-каналу. Баланс показує PLP, Ethereum і GRAM з їхніми знаками. Send, Receive, Deals і PIN зняті з того самого вікна.

## Distribution

| Поле форми | Значення |
| --- | --- |
| Payments | Free of charge |
| Visibility | Unlisted на час першої перевірки, потім Public |
| Distribution | All regions |

У розширенні немає покупок, підписок і платного контенту. **Contains in-app purchases** не ставте.

**Unlisted** відкриває картку за прямим посиланням і не показує її в пошуку магазину. **Private** бачать лише trusted testers. **Public** - у пошуку Chrome Web Store. Після того як картка пройде перевірку, перемкніть видимість на **Public**.

**All regions** - усі країни магазину. **All unlisted regions** не вибирайте: це не повне покриття.

## Test instructions

Окремого логіна немає: гаманець створюється локально. PIN від 4 до 20 цифр, після набору натисніть OK. Клавіатура PIN перемішана.

| Поле | Значення |
| --- | --- |
| Username | `none` |
| Password | `1234` |

Additional instructions (451 символ із 500):

```
No server account. Click the toolbar icon, then Open onboarding. Choose Create a new wallet. Enter PIN 1234 and press OK (the keypad shuffles the digits). Name the wallet Reviewer, leave seed index 0, and click Generate wallet. Save the recovery phrase shown on that page, tick the checkbox, and continue. Open the side panel from the toolbar to see the PLP balance, Receive address, and Send form. The default network is the public Platarium testnet.
```

## Privacy

Тексти нижче вставляються в форму Privacy як є. Ліміт кожного поля - 1 000 символів.

### Single purpose description

```
Platarium Multi Pass is a non-custodial wallet for the Platarium network. It creates keys on this device, shows the PLP balance, and lets the user send, receive, and approve a website connection from the Chrome side panel. Transfers are signed locally. A site cannot move funds unless the user approves that request in the panel.
```

### storage justification

```
chrome.storage.local holds the encrypted vault (private keys and recovery phrase), the account list, the selected account, the RPC endpoint, and PIN lockout counters. chrome.storage.session holds a site-connection prompt until the user approves or declines it, and a one-time handoff into full-page onboarding. This data stays in the browser profile and is not uploaded to a Platarium account.
```

### sidePanel justification

```
The wallet window is the Chrome side panel. This permission opens that panel from the toolbar icon and when a website asks to connect, so the user can approve or decline beside the page.
```

### notifications justification

```
Shows one system notification when a website asks to connect and the side panel is not in front. The notification names that site and tells the user to open the panel to approve or decline. It is not used for marketing or unrelated alerts.
```

### alarms justification

```
Wakes the extension every three minutes to check the public addresses of the open wallet for a new incoming PLP, Ethereum, or GRAM transfer. When one arrives, the wallet shows a single notification with the amount. The alarm does not read browsing history or page content, and it does not run while the wallet has no account to watch.
```

### tabs justification

```
Opens the full-page onboarding tab when the user creates or restores a wallet, or focuses that tab if it is already open. Also reads the current tab id and window id so the side panel can open on that window. It does not read browsing history, titles, or page content.
```

### Host permission justification

```
The content script is injected on http and https pages so a site can request a wallet connection. The script does not read the page. It only forwards a message the page itself sends, then waits for the user to approve it. The packaged inpage.js is what the page talks to. The same host access lets the wallet call the Platarium testnet RPC, or a localhost node the user sets, to read a balance and broadcast a signed transfer.
```

### Remote code

**No, I am not using Remote code.**

Усі скрипти лежать у пакеті, включно з `inpage.js`. Немає зовнішнього JavaScript, Wasm чи `eval`. Шрифт Inter і логотип - це CSS та картинка, не код.

Якщо поле Justification все одно обов’язкове:

```
Every script ships inside the extension package, including inpage.js, loaded with chrome.runtime.getURL. There is no remote JavaScript, Wasm, or eval. The font stylesheet and the logo image are not executable code.
```

### Data usage

Відмітити лише **Financial and payment information**. Баланс і підписана транзакція йдуть на RPC, який обрав користувач (за замовчуванням тестнет Platarium). Номерів карток немає.

Не відмічати: Personally identifiable information, Health information, Authentication information, Personal communications, Location, Web history, User activity, Website content. PIN і ключі лишаються в зашифрованому сховищі на пристрої і нікуди не надсилаються. Скрипт не читає історію чи вміст сторінки.

Усі три сертифікації відмітити:

- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

### Privacy policy URL

```
https://platarium.com/legal/privacy-policy
```

Жива сторінка ще без абзацу про розширення. Текст уже додано в `platarium-com-main` (розділ Chrome extension, дата 10 October 2026). Його треба опублікувати до відправки картки, бо форма вимагає, щоб політика збігалася з цими відповідями.
