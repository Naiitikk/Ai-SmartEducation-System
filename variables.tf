variable "project" {
  type    = string
  default = "smart-learning"
}

variable "prefix" {
  type    = string
  default = "slp"
}

variable "region" {
  type    = string
  default = "us-east-1"
}

variable "environment" {
  type    = string
  default = "dev"
}

variable "create_ecs" {
  type    = bool
  default = true
}

variable "create_aurora" {
  type    = bool
  default = true
}

variable "create_opensearch" {
  type    = bool
  default = true
}

variable "db_username" {
  type    = string
  default = "slpadmin"
}

variable "db_password" {
  description = "Database master password - override in terraform.tfvars or via CI secrets"
  type        = string
  default     = "ChangeMe123!"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}
