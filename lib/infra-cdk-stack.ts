import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';

export interface InfraCdkStackProps extends cdk.StackProps {
  vpcId: string;
  subnetId: string;
  securityGroupId: string;
  keyName?: string;
  instanceType?: string;
  instanceName?: string;
  associatePublicIp?: boolean;
}

export class InfraCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: InfraCdkStackProps) {
    super(scope, id, props);

    // Import existing components (no new VPC/Subnet/SG created)
    const vpc = ec2.Vpc.fromLookup(this, 'Vpc', { vpcId: props.vpcId });
    const subnet = ec2.Subnet.fromSubnetId(this, 'Subnet', props.subnetId);
    const sg = ec2.SecurityGroup.fromSecurityGroupId(this, 'Sg', props.securityGroupId);

    // IAM role for SSM Session Manager (recommended)
    const role = new iam.Role(this, 'Ec2Role', {
      assumedBy: new iam.ServicePrincipal('ec2.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonSSMManagedInstanceCore'),
      ],
      description: 'Allows SSM connectivity for the EC2 instance',
    });

    const instance = new ec2.Instance(this, 'Server', {
      vpc,
      vpcSubnets: { subnets: [subnet] },
      securityGroup: sg,
      role,
      keyName: props.keyName,
      instanceType: new ec2.InstanceType(props.instanceType ?? 't3.micro'),
      machineImage: ec2.MachineImage.latestAmazonLinux2023(),
      associatePublicIpAddress: props.associatePublicIp ?? false,
    });

    if (props.instanceName) {
      cdk.Tags.of(instance).add('Name', props.instanceName);
    }

    new cdk.CfnOutput(this, 'InstanceId', { value: instance.instanceId });
    new cdk.CfnOutput(this, 'PrivateIp', { value: instance.instancePrivateIp });
    new cdk.CfnOutput(this, 'PublicIp', { value: instance.instancePublicIp });
  }
}