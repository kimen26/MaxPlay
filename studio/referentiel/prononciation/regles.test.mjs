import test from 'node:test';
import assert from 'node:assert/strict';
import { fautes, motsEnUs, normaliser, exigerPrononciation } from './regles.mjs';

const mots = (t) => fautes(t).map((f) => f.mot);

test('un nom latin brut est refusé, la graphie « -uce » passe', () => {
  assert.deepEqual(mots('Il file : Gallimimus ! Le Diplodocus aussi.'), ['Gallimimus', 'Diplodocus']);
  assert.deepEqual(mots('Il file : Gallimimuce ! Le Di-plo-do-cuce aussi, tout doux.'), []);
  assert.deepEqual(mots('Di-plo-do-kuss'), ['Di-plo-do-kuss']);
});
test('un décimal est refusé, « 1 mètre 80 » passe', () => {
  assert.equal(mots('Il fait 1 virgule 8 mètre').length, 1);
  assert.equal(mots('Il fait 1,8 m').length, 1);
  assert.deepEqual(mots('Il fait 1 mètre 80, il pèse 2200 kilos'), []);
});
test('les mots français ne sont pas pris pour des noms latins', () => {
  assert.deepEqual(motsEnUs('Des trous, le pouce, nous, vous, connus, le bus, dessus'), []);
  assert.deepEqual(motsEnUs('Le Doedicurus et le Saurolofuce'), ['Doedicurus', 'Saurolofuce']);
});
test('le mot envoyé retrouve le mot transcrit', () => {
  assert.equal(normaliser('Di-plo-do-cuce'), normaliser('Diplodocus'));
  assert.equal(normaliser('Compso-gnatuce'), normaliser('Compsognathus'));
});
test('une chanson française fautive est bloquée, une anglaise non', () => {
  assert.throws(() => exigerPrononciation('Les dinos et les bus, une danse dans des rues avec Gallimimus'), /Gallimimus/);
  assert.doesNotThrow(() => exigerPrononciation('The dinos dance the samba with Gallimimus'));
});
