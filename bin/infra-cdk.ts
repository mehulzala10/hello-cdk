#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { InfraCdkStack } from '../lib/infra-cdk-stack';

const app = new cdk.App();

new InfraCdkStack(app, 'InfraCdkStack', {
  env: {
    account: '123456789012',
    region: 'ap-southeast-2',
  },

  vpcId: 'vpc-0123456789abcdef0',
  subnetId: 'subnet-0123456789abcdef0',
  securityGroupId: 'sg-0123456789abcdef0',

  keyName: 'my-ec2-keypair',
  instanceType: 't3.micro',
  instanceName: 'cdk-ec2',
  associatePublicIp: false,
});