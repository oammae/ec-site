import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as ecr from 'aws-cdk-lib/aws-ecr';
import * as elbv2 from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import * as rds from 'aws-cdk-lib/aws-rds';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const projectName = this.node.tryGetContext('projectName') as string;
    const allowedOrigins = this.node.tryGetContext('allowedOrigins') as string[];

    cdk.Tags.of(this).add('project', projectName);
    cdk.Tags.of(this).add('auto-delete', 'no');

    // ============================================================
    // 1. VPC
    // ============================================================
    const vpc = new ec2.Vpc(this, 'Vpc', {
      maxAzs: 2,
      natGateways: 0,
      subnetConfiguration: [
        { name: 'Public', subnetType: ec2.SubnetType.PUBLIC, cidrMask: 20 },
        { name: 'Private', subnetType: ec2.SubnetType.PRIVATE_ISOLATED, cidrMask: 20 },
      ],
    });

    // ============================================================
    // 2. セキュリティグループ
    // ============================================================
    const albSg = new ec2.SecurityGroup(this, 'AlbSg', { vpc });
    albSg.addIngressRule(ec2.Peer.anyIpv4(), ec2.Port.tcp(80));

    const ecsSg = new ec2.SecurityGroup(this, 'EcsSg', { vpc });
    ecsSg.addIngressRule(albSg, ec2.Port.tcp(3000), 'Rails from ALB');
    ecsSg.addIngressRule(albSg, ec2.Port.tcp(80), 'Nginx from ALB');

    const rdsSg = new ec2.SecurityGroup(this, 'RdsSg', { vpc });
    rdsSg.addIngressRule(ecsSg, ec2.Port.tcp(5432));

    // ============================================================
    // 3. RDS
    // ============================================================
    const db = new rds.DatabaseInstance(this, 'Database', {
      engine: rds.DatabaseInstanceEngine.postgres({ version: rds.PostgresEngineVersion.VER_16 }),
      instanceType: ec2.InstanceType.of(ec2.InstanceClass.T3, ec2.InstanceSize.MICRO),
      vpc,
      vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_ISOLATED },
      securityGroups: [rdsSg],
      databaseName: 'ec_site_production',
      credentials: rds.Credentials.fromGeneratedSecret('ec_site', {
        secretName: `${projectName}/rds-credentials`,
      }),
      multiAz: false,
      allocatedStorage: 20,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // ============================================================
    // 4. S3 + CloudFront（既存）
    // ============================================================
    const imageBucket = new s3.Bucket(this, 'ImageBucket', {
      bucketName: `${projectName}-product-images`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      cors: [
        {
          allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.PUT],
          allowedOrigins,
          allowedHeaders: ['*'],
        },
      ],
    });

    const distribution = new cloudfront.Distribution(this, 'ImageCdn', {
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(imageBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
    });

    // ============================================================
    // 5. Cognito（既存）
    // ============================================================
    const userPool = new cognito.UserPool(this, 'UserPool', {
      userPoolName: `${projectName}-users`,
      selfSignUpEnabled: true,
      signInAliases: { email: true },
      autoVerify: { email: true },
      passwordPolicy: {
        minLength: 8,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: false,
      },
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const userPoolClient = new cognito.UserPoolClient(this, 'UserPoolClient', {
      userPool,
      userPoolClientName: `${projectName}-web`,
      authFlows: { userSrp: true },
      oAuth: {
        flows: { authorizationCodeGrant: true },
        scopes: [cognito.OAuthScope.OPENID, cognito.OAuthScope.EMAIL, cognito.OAuthScope.PROFILE],
        callbackUrls: allowedOrigins,
        logoutUrls: allowedOrigins,
      },
    });

    // ============================================================
    // 6. ECR
    // ============================================================
    const backendRepo = new ecr.Repository(this, 'BackendRepo', {
      repositoryName: `${projectName}-backend`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      emptyOnDelete: true,
    });

    const frontendRepo = new ecr.Repository(this, 'FrontendRepo', {
      repositoryName: `${projectName}-frontend`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      emptyOnDelete: true,
    });

    // ============================================================
    // 7. ECS クラスター
    // ============================================================
    const cluster = new ecs.Cluster(this, 'Cluster', {
      vpc,
      clusterName: `${projectName}-cluster`,
    });

    // EC2 キャパシティ（Frontend 用）
    cluster.addCapacity('Ec2Capacity', {
      instanceType: ec2.InstanceType.of(ec2.InstanceClass.T4G, ec2.InstanceSize.MICRO),
      desiredCapacity: 1,
      minCapacity: 1,
      maxCapacity: 2,
      machineImage: ecs.EcsOptimizedImage.amazonLinux2023(ecs.AmiHardwareType.ARM),
      vpcSubnets: { subnetType: ec2.SubnetType.PUBLIC },
      associatePublicIpAddress: true,
    });

    const logGroup = new logs.LogGroup(this, 'LogGroup', {
      logGroupName: `/ecs/${projectName}`,
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // SSM パラメータ参照
    const railsMasterKey = ecs.Secret.fromSsmParameter(
      ssm.StringParameter.fromSecureStringParameterAttributes(this, 'RailsMasterKey', {
        parameterName: `/${projectName}/production/RAILS_MASTER_KEY`,
      })
    );
    const dbPassword = ecs.Secret.fromSecretsManager(db.secret!, 'password');

    // ============================================================
    // 8. Backend サービス (Fargate)
    // ============================================================
    const backendTaskDef = new ecs.FargateTaskDefinition(this, 'BackendTaskDef', {
      cpu: 256,
      memoryLimitMiB: 512,
      runtimePlatform: {
        cpuArchitecture: ecs.CpuArchitecture.ARM64,
        operatingSystemFamily: ecs.OperatingSystemFamily.LINUX,
      },
    });

    backendTaskDef.executionRole?.addToPrincipalPolicy(new iam.PolicyStatement({
      actions: ['ssm:GetParameters'],
      resources: [`arn:aws:ssm:${this.region}:${this.account}:parameter/${projectName}/production/*`],
    }));

    // S3 へのアクセス権限
    imageBucket.grantReadWrite(backendTaskDef.taskRole!);

    backendTaskDef.addContainer('backend', {
      image: ecs.ContainerImage.fromEcrRepository(backendRepo, 'latest'),
      logging: ecs.LogDrivers.awsLogs({ streamPrefix: 'backend', logGroup }),
      environment: {
        RAILS_ENV: 'production',
        DATABASE_HOST: db.dbInstanceEndpointAddress,
        DATABASE_NAME: 'ec_site_production',
        DATABASE_USERNAME: 'ec_site',
        S3_BUCKET: imageBucket.bucketName,
        CLOUDFRONT_DOMAIN: distribution.distributionDomainName,
        COGNITO_USER_POOL_ID: userPool.userPoolId,
        COGNITO_CLIENT_ID: userPoolClient.userPoolClientId,
        AWS_REGION: this.region,
      },
      secrets: {
        RAILS_MASTER_KEY: railsMasterKey,
        DATABASE_PASSWORD: dbPassword,
      },
      portMappings: [{ containerPort: 3000 }],
    });

    // ============================================================
    // 9. Frontend サービス (EC2) — 障害注入しやすいように EC2 ベース
    // ============================================================
    const frontendTaskDef = new ecs.Ec2TaskDefinition(this, 'FrontendTaskDef', {
      networkMode: ecs.NetworkMode.AWS_VPC,
    });

    frontendTaskDef.addContainer('frontend', {
      image: ecs.ContainerImage.fromEcrRepository(frontendRepo, 'latest'),
      logging: ecs.LogDrivers.awsLogs({ streamPrefix: 'frontend', logGroup }),
      portMappings: [{ containerPort: 80 }],
      memoryLimitMiB: 256,
    });

    // ============================================================
    // 10. ALB
    // ============================================================
    const alb = new elbv2.ApplicationLoadBalancer(this, 'Alb', {
      vpc,
      internetFacing: true,
      securityGroup: albSg,
    });

    const listener = alb.addListener('HttpListener', { port: 80 });

    // Backend サービス
    const backendService = new ecs.FargateService(this, 'BackendService', {
      cluster,
      taskDefinition: backendTaskDef,
      desiredCount: 1,
      enableExecuteCommand: true,
      assignPublicIp: true,
      securityGroups: [ecsSg],
      vpcSubnets: { subnetType: ec2.SubnetType.PUBLIC },
      healthCheckGracePeriod: cdk.Duration.seconds(60),
    });

    // Frontend サービス (EC2)
    const frontendService = new ecs.Ec2Service(this, 'FrontendService', {
      cluster,
      taskDefinition: frontendTaskDef,
      desiredCount: 1,
      enableExecuteCommand: true,
      securityGroups: [ecsSg],
    });

    // ALB ルーティング: /api/* → Backend, それ以外 → Frontend
    const backendTargetGroup = listener.addTargets('BackendTarget', {
      port: 3000,
      protocol: elbv2.ApplicationProtocol.HTTP,
      targets: [backendService],
      priority: 10,
      conditions: [elbv2.ListenerCondition.pathPatterns(['/api/*', '/up'])],
      healthCheck: { path: '/up', interval: cdk.Duration.seconds(30) },
    });

    const frontendTargetGroup = listener.addTargets('FrontendTarget', {
      port: 80,
      protocol: elbv2.ApplicationProtocol.HTTP,
      targets: [frontendService],
      healthCheck: { path: '/', interval: cdk.Duration.seconds(30) },
    });

    // Backend に ALB ドメインを環境変数で渡す（CORS 用）
    backendTaskDef.defaultContainer!.addEnvironment('ALLOWED_ORIGINS', `http://${alb.loadBalancerDnsName}`);

    // ============================================================
    // 11. CloudWatch アラーム — DevOps Agent が自動検知して調査開始
    // ============================================================

    new cloudwatch.Alarm(this, 'BackendCpuAlarm', {
      metric: backendService.metricCpuUtilization(),
      threshold: 90,
      evaluationPeriods: 5,
      alarmDescription: 'Backend CPU utilization > 90% for 5 minutes',
    });

    new cloudwatch.Alarm(this, 'Http5xxAlarm', {
      metric: alb.metric('HTTPCode_ELB_5XX_Count', {
        statistic: 'Sum',
        period: cdk.Duration.minutes(1),
      }),
      threshold: 10,
      evaluationPeriods: 1,
      alarmDescription: 'ALB 5xx errors > 10 per minute',
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });

    new cloudwatch.Alarm(this, 'LatencyAlarm', {
      metric: alb.metric('TargetResponseTime', {
        statistic: 'Average',
        period: cdk.Duration.minutes(1),
      }),
      threshold: 3,
      evaluationPeriods: 3,
      alarmDescription: 'ALB average response time > 3s for 3 minutes',
    });

    new cloudwatch.Alarm(this, 'BackendHealthAlarm', {
      metric: new cloudwatch.Metric({
        metricName: 'HealthyHostCount',
        namespace: 'AWS/ApplicationELB',
        dimensionsMap: {
          TargetGroup: backendTargetGroup.targetGroupFullName,
          LoadBalancer: alb.loadBalancerFullName,
        },
        statistic: 'Minimum',
        period: cdk.Duration.minutes(1),
      }),
      threshold: 1,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.LESS_THAN_THRESHOLD,
      alarmDescription: 'No healthy backend targets',
      treatMissingData: cloudwatch.TreatMissingData.BREACHING,
    });

    new cloudwatch.Alarm(this, 'FrontendHealthAlarm', {
      metric: new cloudwatch.Metric({
        metricName: 'HealthyHostCount',
        namespace: 'AWS/ApplicationELB',
        dimensionsMap: {
          TargetGroup: frontendTargetGroup.targetGroupFullName,
          LoadBalancer: alb.loadBalancerFullName,
        },
        statistic: 'Minimum',
        period: cdk.Duration.minutes(1),
      }),
      threshold: 1,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.LESS_THAN_THRESHOLD,
      alarmDescription: 'No healthy frontend targets',
      treatMissingData: cloudwatch.TreatMissingData.BREACHING,
    });

    // ============================================================
    // 出力
    // ============================================================
    new cdk.CfnOutput(this, 'AlbDnsName', { value: alb.loadBalancerDnsName });
    new cdk.CfnOutput(this, 'BackendRepoUri', { value: backendRepo.repositoryUri });
    new cdk.CfnOutput(this, 'FrontendRepoUri', { value: frontendRepo.repositoryUri });
    new cdk.CfnOutput(this, 'ImageBucketName', { value: imageBucket.bucketName });
    new cdk.CfnOutput(this, 'CloudFrontDomain', { value: distribution.distributionDomainName });
    new cdk.CfnOutput(this, 'UserPoolId', { value: userPool.userPoolId });
    new cdk.CfnOutput(this, 'UserPoolClientId', { value: userPoolClient.userPoolClientId });
    new cdk.CfnOutput(this, 'RdsEndpoint', { value: db.dbInstanceEndpointAddress });
  }
}
