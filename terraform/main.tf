terraform {
    required_version = ">= 1.5.7"
    required_providers {
        aws = {
            source  = "hashicorp/aws"
            version = "~> 6.0"
        }
    }
    backend "s3" {        
        key    = "amzscraper-terraform.tfstate"
        region = "us-west-2"
        profile = "512752756525_AdministratorAccess"
        bucket = "robterraformstate"
    }
}

provider "aws" {
    region = "us-east-1"
}