// Run with node --import tsx --test src/_games/potions/v2/parse.test.cjs
const assert = require("node:assert/strict");
const test = require("node:test");
const { _parseSheet } = require("./parse.ts");

test("assigns starter codes by name in sheet order, even across rows", async () => {
  const cards = await _parseSheet(
    [
      "Name,Num,Starter Deck,Art",
      'Moss,2,"A,B,C",first',
      'Salt,2,"D,E",other',
      'Moss,2,"X,Y",last',
    ].join("\n"),
  );

  assert.deepEqual(
    cards.map(({ name, starterDeck, art }) => [name, starterDeck, art]),
    [
      ["Moss", "A", "first"],
      ["Moss", "B", "first"],
      ["Salt", "D", "other"],
      ["Salt", "E", "other"],
      ["Moss", "C", "last"],
      ["Moss", undefined, "last"],
    ],
  );
});

test("keeps copies independent when the starter column is absent", async () => {
  const cards = await _parseSheet("Name,Num,Art\nMoss,2,");
  assert.notEqual(cards[0], cards[1]);
  assert.deepEqual(cards.map((card) => card.starterDeck), [undefined, undefined]);
});

test("treats names inherited from Object as ordinary card names", async () => {
  const cards = await _parseSheet("Name,Num,Starter Deck,Art\nconstructor,2,A,");
  assert.deepEqual(cards.map((card) => card.starterDeck), ["A", undefined]);
});
