#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { InfraStack } from '../lib/infra-stack';
import { DevOpsAgentStack } from '../lib/devops-agent-stack';

const app = new cdk.App();

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION,
};

new InfraStack(app, 'EcSiteStack', { env });
new DevOpsAgentStack(app, 'DevOpsAgentStack', { env });
