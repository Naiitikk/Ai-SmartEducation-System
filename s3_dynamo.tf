resource "random_id" "bucket_id" {
  byte_length = 4
}

resource "aws_s3_bucket" "media" {
  bucket = "${var.prefix}-media-${var.environment}-${random_id.bucket_id.hex}"
  acl    = "private"

  versioning { enabled = true }

  server_side_encryption_configuration {
    rule {
      apply_server_side_encryption_by_default { sse_algorithm = "AES256" }
    }
  }

  lifecycle_rule {
    id      = "expire-cold"
    enabled = true
    expiration { days = 365 }
    noncurrent_version_expiration { days = 90 }
  }

  tags = { Name = "${var.prefix}-media" }
}

resource "aws_dynamodb_table" "sessions" {
  name         = "${var.prefix}-sessions-${var.environment}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "id"

  attribute { name = "id" type = "S" }

  tags = { Name = "${var.prefix}-sessions" }
}

resource "random_id" "frontend_bucket_id" {
  byte_length = 4
}

resource "aws_s3_bucket" "frontend" {
  bucket = "${var.prefix}-frontend-${var.environment}-${random_id.frontend_bucket_id.hex}"
  acl    = "private"

  versioning { enabled = true }

  server_side_encryption_configuration {
    rule {
      apply_server_side_encryption_by_default { sse_algorithm = "AES256" }
    }
  }

  tags = { Name = "${var.prefix}-frontend" }
}

resource "aws_s3_bucket_public_access_block" "frontend" {
  bucket = aws_s3_bucket.frontend.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_policy" "frontend_policy" {
  bucket = aws_s3_bucket.frontend.id
  policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      {
        Sid = "AllowCloudFrontServiceAccess",
        Effect = "Allow",
        Principal = { CanonicalUser = aws_cloudfront_origin_access_identity.oai.s3_canonical_user_id },
        Action = [ "s3:GetObject" ],
        Resource = "${aws_s3_bucket.frontend.arn}/*"
      }
    ]
  })
}
