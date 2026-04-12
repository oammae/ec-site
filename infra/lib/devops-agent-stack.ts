import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as devopsagent from 'aws-cdk-lib/aws-devopsagent';

export class DevOpsAgentStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const projectName = this.node.tryGetContext('projectName') as string;

    cdk.Tags.of(this).add('auto-delete', 'no');

    // 1. Agent Space ロール
    const agentSpaceRole = new iam.Role(this, 'AgentSpaceRole', {
      roleName: `${projectName}-devops-agent`,
      assumedBy: new iam.ServicePrincipal('aidevops.amazonaws.com', {
        conditions: {
          StringEquals: { 'aws:SourceAccount': this.account },
          ArnLike: {
            'aws:SourceArn': `arn:aws:aidevops:${this.region}:${this.account}:agentspace/*`,
          },
        },
      }),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('AIDevOpsAgentAccessPolicy'),
      ],
      inlinePolicies: {
        AllowCreateServiceLinkedRoles: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              actions: ['iam:CreateServiceLinkedRole'],
              resources: [
                `arn:aws:iam::${this.account}:role/aws-service-role/resource-explorer-2.amazonaws.com/AWSServiceRoleForResourceExplorer`,
              ],
            }),
          ],
        }),
      },
    });

    // 2. Operator App ロール
    const operatorRole = new iam.Role(this, 'OperatorRole', {
      roleName: `${projectName}-devops-agent-operator`,
      assumedBy: new iam.ServicePrincipal('aidevops.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('AIDevOpsOperatorAppAccessPolicy'),
      ],
    });

    const trustPolicy = new iam.PolicyDocument({
      statements: [
        new iam.PolicyStatement({
          effect: iam.Effect.ALLOW,
          principals: [new iam.ServicePrincipal('aidevops.amazonaws.com')],
          actions: ['sts:AssumeRole', 'sts:TagSession'],
          conditions: {
            StringEquals: { 'aws:SourceAccount': this.account },
            ArnLike: {
              'aws:SourceArn': `arn:aws:aidevops:${this.region}:${this.account}:agentspace/*`,
            },
          },
        }),
      ],
    });
    (operatorRole.node.defaultChild as iam.CfnRole).assumeRolePolicyDocument = trustPolicy;

    // 3. Agent Space
    const agentSpace = new devopsagent.CfnAgentSpace(this, 'AgentSpace', {
      name: `${projectName}-agent`,
      description: `DevOps Agent for ${projectName} monitoring`,
      operatorApp: {
        iam: { operatorAppRoleArn: operatorRole.roleArn },
      },
    });

    // 4. AWS アカウント紐付け
    const association = new devopsagent.CfnAssociation(this, 'AwsAssociation', {
      agentSpaceId: agentSpace.ref,
      serviceId: 'aws',
      configuration: {
        aws: {
          accountId: this.account,
          accountType: 'monitor',
          assumableRoleArn: agentSpaceRole.roleArn,
        },
      },
    });
    association.addDependency(agentSpace);

    // 5. Vended Logs
    const agentLogGroup = new logs.LogGroup(this, 'AgentLogGroup', {
      logGroupName: `/aws/aidevops/${projectName}`,
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const deliverySource = new logs.CfnDeliverySource(this, 'AgentDeliverySource', {
      name: `${projectName}-agent-logs`,
      resourceArn: agentSpace.attrArn,
      logType: 'APPLICATION_LOGS',
    });

    const deliveryDestination = new logs.CfnDeliveryDestination(this, 'AgentDeliveryDestination', {
      name: `${projectName}-agent-logs-dest`,
      destinationResourceArn: agentLogGroup.logGroupArn,
      outputFormat: 'json',
    });

    const delivery = new logs.CfnDelivery(this, 'AgentDelivery', {
      deliverySourceName: deliverySource.ref,
      deliveryDestinationArn: deliveryDestination.attrArn,
    });
    delivery.addDependency(deliverySource);
    delivery.addDependency(deliveryDestination);

    // 出力
    new cdk.CfnOutput(this, 'AgentSpaceArn', { value: agentSpace.attrArn });
    new cdk.CfnOutput(this, 'AgentSpaceRoleArn', { value: agentSpaceRole.roleArn });
    new cdk.CfnOutput(this, 'OperatorRoleArn', { value: operatorRole.roleArn });
  }
}
