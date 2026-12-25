/** Shared settings grammar: ordinary compiler inputs, pair ownership, order and legacy compatibility. */
import assert from 'node:assert/strict';import test from 'node:test';import {loadPortableModules} from './support/portableTypeScript.mjs';
const loaded=loadPortableModules(['src/core/contracts/ontologyConfiguration.ts','src/core/graph/settingsPolicy.ts']);const c=loaded.exports;
const hierarchy=(overrides={})=>Object.fromEntries(c.ONTOLOGY_GROUPS.map(group=>[group,overrides[group]??[]]));
const input=(overrides={})=>({hierarchy:hierarchy(overrides),ontologyPairingVersion:1});
const policy=h=>({...h,inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:false,noteTypeField:'Type',primaryTagField:'tags',tagStyleList:[],baseNodeStyle:{}});
for(const [role,group] of Object.entries(c.ONTOLOGY_ROLE_GROUP)){
 if(!c.ONTOLOGY_RECIPROCAL[role])continue;
 test(`pair expansion and reciprocal lookup preserve ${role} physical roles`,()=>{const source=input({[group]:['first/second']});const result=c.ontologyConfiguration(source);assert.deepEqual(result.pairs.get('first'),{field:'first',partner:'second',role,partnerRole:c.ONTOLOGY_RECIPROCAL[role]});assert(result.hierarchy[group].includes('first'));assert(result.hierarchy[c.ONTOLOGY_ROLE_GROUP[c.ONTOLOGY_RECIPROCAL[role]]].includes('second'));assert.equal(result.pairs.get('second').partner,'first');assert.strictEqual(c.ontologyConfiguration(source),result);});
}
for(const [label,lists,issue] of [
 ['self',{previous:['A/a']},'self'],['normalized self',{previous:['Replies to/replies-to']},'self'],['duplicate',{previous:['A/B','A/B']},'duplicate'],['reversed',{previous:['A/B'],next:['B/A']},'duplicate'],['chain',{previous:['A/B'],next:['B/C']},'duplicate'],['competing partner',{previous:['A/B','C/B']},'duplicate'],['conflicting assignment',{previous:['A/B'],parents:['B']},'role'],['hidden pair',{hidden:['A/B']},'role'],['excluded pair',{exclusions:['A/B']},'role'],['missing first',{previous:['/B']},'malformed'],['missing second',{previous:['A/']},'malformed'],['whitespace second',{previous:['A/   ']},'malformed'],['whitespace first',{previous:['   /B']},'malformed'],['too many separators',{previous:['A/B/C']},'malformed'],['bad escape',{previous:['A\\x']},'malformed'],['unfinished escape',{previous:['A\\']},'malformed'],
])test(`invalid ${label} configuration is rejected`,()=>assert.throws(()=>c.ontologyConfiguration(input(lists)),error=>error.issue===issue));
test('legacy literal slash and backslash fields round trip losslessly and cannot opt into pairing accidentally',()=>{const original=hierarchy({previous:['a/b','a\\/b','a\\b','same','same','','   ']});const legacy=c.ontologyConfiguration({hierarchy:original});assert.strictEqual(legacy.hierarchy,original);assert.equal(legacy.pairs.size,0);const upgraded=c.ontologyConfiguration({hierarchy:c.escapeLegacyOntology(original),ontologyPairingVersion:1});assert.deepEqual(upgraded.hierarchy,original);assert.equal(upgraded.pairs.size,0);assert.equal(c.encodeIndexSettingsSignature(policy({hierarchy:original})),c.encodeIndexSettingsSignature(policy({hierarchy:c.escapeLegacyOntology(original),ontologyPairingVersion:1})))});
test('pair-only changes preserve effective ordering, multiplicity and semantic signature',()=>{const before=input({previous:['Z','A','other','other'],next:['Q','B','R']});const after={...before,hierarchy:c.assignOntologyField(before,'A','previous','B')};assert.deepEqual(c.ontologyConfiguration(after).hierarchy,c.ontologyConfiguration(before).hierarchy);assert.equal(c.encodeIndexSettingsSignature(policy(before)),c.encodeIndexSettingsSignature(policy(after)));const effects=c.classifySettingsChange(c.captureSettingsPolicy(policy(before)),c.captureSettingsPolicy(policy(after)));assert.equal(effects.semanticInvalidation,false);assert.deepEqual(effects.changedKeys,['ontologyPairs']);assert.equal(effects.render,true);assert.notStrictEqual(after.hierarchy.previous,before.hierarchy.previous);assert.deepEqual(before.hierarchy.previous,['Z','A','other','other']);});
test('unpair and replacement preserve both fields, unrelated raw entries and former partner assignments',()=>{const initial=input({previous:['Z','A','other','other'],next:['Q','B','C','R']});const paired={...initial,hierarchy:c.assignOntologyField(initial,'A','previous','B')};const cleared={...paired,hierarchy:c.assignOntologyField(paired,'A','previous',null)};assert.equal(c.ontologyConfiguration(cleared).pairs.size,0);assert.deepEqual(c.ontologyConfiguration(cleared).hierarchy,c.ontologyConfiguration(initial).hierarchy);const replaced={...paired,hierarchy:c.assignOntologyField(paired,'A','previous','C')};assert.equal(c.ontologyConfiguration(replaced).pairs.get('a').partner,'C');assert.equal(c.ontologyConfiguration(replaced).roles.get('b'),'next');assert.deepEqual(c.ontologyConfiguration(replaced).hierarchy,c.ontologyConfiguration(initial).hierarchy);});
test('editing the counterpart can clear or reverse the same pair without losing original fields',()=>{const source=input({previous:['A/B']});const result={...source,hierarchy:c.assignOntologyField(source,'B','next',null)};assert.deepEqual(c.ontologyConfiguration(result).hierarchy.previous,['A']);assert.deepEqual(c.ontologyConfiguration(result).hierarchy.next,['B']);assert.equal(c.ontologyConfiguration(result).pairs.size,0);});
test('a field cannot steal a partner or pair across incompatible roles',()=>{const source=input({previous:['A/B','C'],parents:['D']});assert.throws(()=>c.assignOntologyField(source,'C','previous','B'),error=>error.issue==='duplicate');assert.throws(()=>c.assignOntologyField(source,'C','previous','D'),error=>error.issue==='role');});
test('a newly expanded pair cannot reuse a literal-semantics snapshot',()=>{const literal=policy({hierarchy:hierarchy({previous:['A/B']})}),expanded=policy(input({previous:['A/B']}));const result=c.compareIndexSettingsSignature(c.encodeIndexSettingsSignature(literal),expanded);assert.equal(result.compatible,false);assert.equal(result.reason,'semantic-settings-changed');});

test('blank legacy placeholders remain in semantic signatures but are never offered as partners',()=>{const source=input({previous:['A'],next:['','   ','B']});const paired={...source,hierarchy:c.assignOntologyField(source,'A','previous','B')};assert.deepEqual(c.ontologyConfiguration(source).hierarchy.next,['','   ','B']);assert.deepEqual(c.eligibleOntologyPartners(c.ontologyConfiguration(source),'A','previous'),['B']);assert.equal(c.encodeIndexSettingsSignature(policy(source)),c.encodeIndexSettingsSignature(policy(paired)));});
test('ordinary legacy aliases survive unchanged and paired modal saves',()=>{const source=input({previous:['A'],next:['B']});source.hierarchy.friends=['Legacy alias'];assert.deepEqual(c.assignOntologyField(source,'A','previous',null),source.hierarchy);assert.deepEqual(c.assignOntologyField(source,'A','previous','B').friends,['Legacy alias']);});

test('ordinary lookup retains existing Hidden-first precedence without changing duplicate role lists',()=>{const source=input({hidden:['Suppressed'],parents:['Suppressed','Visible'],exclusions:['Visible']});const config=c.ontologyConfiguration(source);assert.equal(config.roles.get('suppressed'),'hidden');assert.equal(config.roles.get('visible'),'parent');assert.deepEqual(config.hierarchy.parents,['Suppressed','Visible']);});

test('settings-only ontology rename keeps raw order, duplicate assignments and literal field spelling',()=>{
 const source=input({children:['Before','Old','Old','After'],exclusions:['Old'],next:['Next']});
 const edit={kind:'assign',field:'New/field',role:'child',partner:null};
 const result=c.applyOntologyEdit(source,edit,'Old');
 assert.deepEqual(result.children,['Before','New\\/field','New\\/field','After']);
 assert.deepEqual(result.exclusions,['New\\/field']);
 assert.deepEqual(source.hierarchy.children,['Before','Old','Old','After']);
 assert.throws(()=>c.applyOntologyEdit(source,{...edit,field:'NEXT'},'Old'),error=>error.issue==='duplicate');
 const paired=input({previous:['First','A/B','Last'],next:['B','Anchor']});
 assert.deepEqual(c.applyOntologyEdit(paired,{kind:'assign',field:'b',role:'next',partner:'A'},'B'),
   {...paired.hierarchy,previous:['First','A/b','Last'],next:['b','Anchor']});
});

for(const [role,reciprocal] of Object.entries(c.ONTOLOGY_RECIPROCAL))test(`atomic new-pair and pair-wide ${role} edits preserve old partners`,()=>{
 const source=input({parents:['Before','A/B','After'],children:['ChildAnchor'],previous:['P/Q']});
 const fresh=c.applyOntologyEdit(source,{kind:'assign',field:'新/field',role,partner:'New\\partner',createPartner:true});
 const config=c.ontologyConfiguration({...source,hierarchy:fresh});assert.equal(config.roles.get('new\\partner'),reciprocal);assert.equal(config.pairs.get('新/field').partner,'New\\partner');assert.deepEqual(source.hierarchy.parents,['Before','A/B','After']);
 const moved=c.applyOntologyEdit(source,{kind:'assign',field:'A',role,partner:'B',movePair:true});const result=c.ontologyConfiguration({...source,hierarchy:moved});assert.equal(result.roles.get('a'),role);assert.equal(result.roles.get('b'),reciprocal);assert.deepEqual(result.pairs.get('p').partner,'Q');
});
test('single-endpoint removal retains implicit counterpart and exact unrelated raw order',()=>{
 const source=input({parents:['First','A/B','Last'],children:['ChildAnchor'],hidden:['kept'],leftFriends:['same','same'],exclusions:['Meta']});
 for(const field of ['A','B']){const result=c.applyOntologyEdit(source,{kind:'remove',field}),config=c.ontologyConfiguration({...source,hierarchy:result});assert(!config.roles.has(field.toLowerCase()));assert(config.roles.has(field==='A'?'b':'a'));assert.equal(config.pairs.size,0);assert.deepEqual(result.leftFriends,['same','same']);assert.deepEqual(result.hidden,['kept']);assert.deepEqual(result.exclusions,['Meta']);}
});
test('atomic edits reject incompatible Child/Challenger and implicit partner creation or stealing',()=>{
 const source=input({children:['Child'],rightFriends:['Challenger'],parents:['P/Q']});
 assert.throws(()=>c.applyOntologyEdit(source,{kind:'assign',field:'Child',role:'child',partner:'Challenger'}),e=>e.issue==='role');
 assert.throws(()=>c.applyOntologyEdit(source,{kind:'assign',field:'New',role:'parent',partner:'Q',createPartner:true}),e=>e.issue==='role');
 assert.throws(()=>c.applyOntologyEdit(source,{kind:'assign',field:'P',role:'hidden',partner:'Q',movePair:true}),e=>e.issue==='role');
});
test('endpoint snapshots detect changed declarations but permit unrelated edits and unchanged Save',()=>{
 const source=input({parents:['A/B','X'],children:['Y']});const before=c.ontologyEndpointState(source,'B');
 const unrelated={...source,hierarchy:c.assignOntologyField(source,'Z','next',null)};assert.deepEqual(c.ontologyEndpointState(unrelated,'B'),before);
 assert.deepEqual(c.applyOntologyEdit(source,{kind:'assign',field:'B',role:'child',partner:'A'}),source.hierarchy);
 assert.notDeepEqual(c.ontologyEndpointState({...source,hierarchy:c.assignOntologyField(source,'A','parent',null)},'B'),before);
});
