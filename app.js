const { demo, gifts } = window.christmasWishlist;
const cover = document.querySelector("#cover");
const wishlist = document.querySelector("#wishlist");
const unwrap = document.querySelector("#unwrap");
const rewrap = document.querySelector("#rewrap");
const year = document.querySelector("#year");
const title = document.querySelector("#wishlist-title");
const allFilter = document.querySelector("#filter-all");
const saleFilter = document.querySelector("#filter-sales");
const grid = document.querySelector("#gift-grid");
const itemCount = document.querySelector("#item-count");
const emptyState = document.querySelector("#empty-state");
const template = document.querySelector("#gift-template");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  trailingZeroDisplay: "stripIfInteger"
});
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

document.querySelector("#demo-note").hidden = !demo;

function activeSale(sale, now) {
  if (!sale) return null;
  return !sale.endsAt || Date.parse(sale.endsAt) > now ? sale : null;
}

function renderGift(gift, sale) {
  const card = template.content.cloneNode(true);
  const image = card.querySelector("img");
  if (gift.image) {
    image.src = gift.image;
    image.alt = gift.imageAlt || gift.name;
  } else {
    image.hidden = true;
    card.querySelector(".photo-placeholder").hidden = false;
  }

  if (gift.imageTile) {
    const [column, row] = gift.imageTile;
    image.classList.add("image-tile");
    image.style.setProperty("--tile-x", `${-column * 100 / 3}%`);
    image.style.setProperty("--tile-y", `${-25 - row * 50}%`);
  }

  card.querySelector("h3").textContent = gift.name;
  const price = card.querySelector(".price");
  const currentPrice = sale?.price ?? gift.price;
  if (Number.isFinite(currentPrice)) {
    price.hidden = false;
    price.querySelector("span").textContent = currency.format(currentPrice);
    if (Number.isFinite(gift.price) && currentPrice < gift.price) {
      const originalPrice = price.querySelector("del");
      originalPrice.textContent = currency.format(gift.price);
      originalPrice.hidden = false;
    }
  }

  const details = card.querySelector(".gift-details");
  for (const [label, value] of [["Size", gift.size], ["Color", gift.color]]) {
    if (!value) continue;
    const detail = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    detail.append(term, description);
    details.append(detail);
  }
  details.hidden = details.childElementCount === 0;

  if (gift.note) {
    const note = card.querySelector(".gift-note");
    note.textContent = gift.note;
    note.hidden = false;
  }

  if (sale) {
    const badge = card.querySelector(".sale-badge");
    badge.textContent = "On sale";
    badge.hidden = false;

    const deadline = sale.endsAt ? `Ends ${shortDate.format(new Date(sale.endsAt.slice(0, 10)))}` : "";
    const saleNote = card.querySelector(".sale-note");
    saleNote.textContent = [deadline, sale.note].filter(Boolean).join(" · ");
    saleNote.hidden = !saleNote.textContent;
  }

  const link = card.querySelector(".shop-link");
  link.href = gift.link;
  link.textContent = demo ? "Find similar items" : "View item";
  link.setAttribute("aria-label", demo ? `Find items similar to ${gift.name}` : `View ${gift.name}`);
  return card;
}

function renderWishlist(salesOnly = false) {
  const now = Date.now();
  const visible = gifts
    .map(gift => ({ gift, sale: activeSale(gift.sale, now) }))
    .filter(({ sale }) => !salesOnly || sale);

  allFilter.setAttribute("aria-pressed", String(!salesOnly));
  saleFilter.setAttribute("aria-pressed", String(salesOnly));
  grid.replaceChildren(...visible.map(({ gift, sale }) => renderGift(gift, sale)));
  itemCount.textContent = `${visible.length} ${visible.length === 1 ? "gift" : "gifts"}`;
  emptyState.hidden = visible.length > 0;
  emptyState.textContent = salesOnly ? "There are no gifts on sale right now." : "The wishlist is empty.";
}

function revealWishlist() {
  renderWishlist();
  cover.hidden = true;
  year.hidden = true;
  wishlist.hidden = false;
  rewrap.hidden = false;
  window.scrollTo(0, 0);
  title.focus({ preventScroll: true });
}

unwrap.addEventListener("click", () => {
  if (reducedMotion.matches) {
    revealWishlist();
    return;
  }
  unwrap.disabled = true;
  cover.classList.add("opening");
  cover.querySelector(".paper-right").addEventListener("animationend", revealWishlist, { once: true });
});

rewrap.addEventListener("click", () => {
  wishlist.hidden = true;
  rewrap.hidden = true;
  year.hidden = false;
  cover.classList.remove("opening");
  cover.hidden = false;
  unwrap.disabled = false;
  window.scrollTo(0, 0);
  unwrap.focus({ preventScroll: true });
});

allFilter.addEventListener("click", () => renderWishlist());
saleFilter.addEventListener("click", () => renderWishlist(true));
