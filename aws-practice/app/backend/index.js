'use strict';

const { SSMClient, GetParameterCommand } = require('@aws-sdk/client-ssm');

const ssm = new SSMClient({});

exports.handler = async (event) => {
  try {
    // Simple routing based on path
    const path = (event.requestContext && event.requestContext.http && event.requestContext.http.path) || '/';
    if (path !== '/hello') {
      return { statusCode: 404, body: JSON.stringify({ error: 'Not Found' }) };
    }

    // Read message from SSM Parameter Store (non-secret String)
    const paramName = process.env.MESSAGE_PARAM || '/aws-practice/message';
    let message = 'Hello from aws-practice!';
    try {
      const resp = await ssm.send(new GetParameterCommand({ Name: paramName }));
      if (resp && resp.Parameter && resp.Parameter.Value) {
        message = resp.Parameter.Value;
      }
    } catch (e) {
      // Parameter might not exist yet; fall back to default
    }

    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ok: true,
        message,
        requestId: event.requestContext && event.requestContext.requestId
      }),
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ ok: false, error: 'Internal Server Error' }) };
  }
};
