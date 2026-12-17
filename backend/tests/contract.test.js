import fields from '../src/routes/fields.json' with { type: 'json' };
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import SwaggerParser from '@apidevtools/swagger-parser';
import Ajv from 'ajv';
import formats from 'ajv-formats';
import YAML from 'yaml';
import routes from '../src/routes/routes.json' with { type: 'json' };
import mocks from '../../frontend/src/mocks/routes.json' with { type: 'json' };
import { profiles, createMock } from '../../frontend/src/mocks/adapter.js';
import { actions } from '../src/routes/index.js';
test('OpenAPI, examples, handlers, mock lists and SAM configuration agree', async () => {
  const spec = await SwaggerParser.validate('../docs/openapi.yaml');
  const md = fs.readFileSync('../docs/api-contract.md', 'utf8');
  const validate = formats(new Ajv({ strict: false }));
  const api = createMock();
  const expected = [];
  for (const [path, methods] of Object.entries(spec.paths))
    for (const [verb, op] of Object.entries(methods)) {
      const method = verb.toUpperCase(),
        name = op.operationId,
        roles = op['x-roles'];
      const code = Number(Object.keys(op.responses)[0]);
      const list = op.parameters.some((p) => p.in === 'query');
      const data =
        op.responses[code].content['application/json'].schema.properties.data;
      assert.deepEqual(
        fields[name],
        Object.keys((list ? data.properties.items.items : data).properties),
      );
      const input = op.requestBody?.content['application/json'];
      expected.push({
        path,
        method,
        name,
        roles,
        list,
        code,
        schema: input?.schema ?? null,
      });
      assert.ok(md.includes('## ' + method + ' ' + path + '\n'));
      if (name !== 'health') assert.equal(typeof actions[name], 'function');
      for (const message of [
        input,
        ...Object.values(op.responses).map(
          (r) => r.content['application/json'],
        ),
      ].filter(Boolean)) {
        assert.ok(
          validate.validate(message.schema, message.example),
          name + validate.errorsText(),
        );
      }
      if (list)
        for (const role of roles) {
          const result = await api(
            path,
            {},
            profiles.find((p) => p.role === role),
          );
          assert.ok(
            validate.validate(
              op.responses[code].content['application/json'].schema,
              result,
            ),
            name + validate.errorsText(),
          );
        }
    }
  assert.equal(expected.length, 19);
  assert.deepEqual(routes, expected);
  assert.deepEqual(mocks, routes);
  const { Resources } = YAML.parse(
    fs.readFileSync('../infrastructure/template.yaml', 'utf8'),
  );
  const tables = Object.keys(Resources).filter(
    (n) => Resources[n].Type === 'AWS::DynamoDB::Table',
  );
  assert.equal(tables.length, 5);
  for (const table of tables) {
    const key = Resources[table].Properties.KeySchema[0].AttributeName;
    assert.ok(
      spec.components.schemas[table.slice(0, -1)].required.includes(key),
    );
    assert.equal(
      Resources.Service.Properties.Environment.Variables[
        table.toUpperCase() + '_TABLE'
      ].Ref,
      table,
    );
  }
});
