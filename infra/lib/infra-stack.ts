import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const projectName = this.node.tryGetContext('projectName') as string;
    const allowedOrigins = this.node.tryGetContext('allowedOrigins') as string[];

    // 商品画像用 S3 バケット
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

    new cdk.CfnOutput(this, 'ImageBucketName', { value: imageBucket.bucketName });
    new cdk.CfnOutput(this, 'ImageBucketArn', { value: imageBucket.bucketArn });
  }
}
